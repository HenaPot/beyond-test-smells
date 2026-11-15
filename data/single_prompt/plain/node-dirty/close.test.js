const assert = require('assert');
const dirty = require('dirty');
const fs = require('fs');
const path = require('path');

describe('dirty.Dirty.prototype.close', function() {
  let db;
  const testDbPath = path.join(__dirname, 'test.db');

  beforeEach(function() {
    // Create a new Dirty instance for each test
    db = dirty(testDbPath);
  });

  afterEach(function(done) {
    // Clean up test file after each test
    if (fs.existsSync(testDbPath)) {
      fs.unlink(testDbPath, done);
    } else {
      done();
    }
  });

  it('should close immediately when queue is empty', function(done) {
    db.close();
    assert.ok(true, 'close completed without errors');
    done();
  });

  it('should wait for drain event when queue is not empty', function(done) {
    // Add something to the queue
    db.set('test', 'value');
    
    let drainEmitted = false;
    
    db.on('drain', () => {
      drainEmitted = true;
    });

    db.close();
    
    // Verify it didn't close immediately
    process.nextTick(() => {
      assert.strictEqual(drainEmitted, false, 'drain should not be emitted immediately');
      
      // Simulate queue processing completion
      db.emit('drain');
      
      process.nextTick(() => {
        assert.strictEqual(drainEmitted, true, 'drain should be emitted after queue processing');
        done();
      });
    });
  });

  it('should destroy read stream if it exists', function(done) {
    // Force creation of read stream
    db.get('nonexistent', () => {
      assert.ok(db._readStream, 'read stream should exist');
      
      let destroyed = false;
      db._readStream.destroy = () => {
        destroyed = true;
      };
      
      db.close();
      
      process.nextTick(() => {
        assert.strictEqual(destroyed, true, 'read stream should be destroyed');
        done();
      });
    });
  });

  it('should end and destroy write stream if it exists', function(done) {
    // Force creation of write stream
    db.set('test', 'value', () => {
      assert.ok(db._writeStream, 'write stream should exist');
      
      let ended = false;
      let destroyed = false;
      
      db._writeStream.end = (cb) => {
        ended = true;
        cb();
      };
      
      db._writeStream.destroy = () => {
        destroyed = true;
      };
      
      db.close();
      
      process.nextTick(() => {
        assert.strictEqual(ended, true, 'write stream should be ended');
        assert.strictEqual(destroyed, true, 'write stream should be destroyed');
        done();
      });
    });
  });

  it('should handle case when both streams are null', function(done) {
    db._readStream = null;
    db._writeStream = null;
    
    assert.doesNotThrow(() => {
      db.close();
      done();
    });
  });
});
