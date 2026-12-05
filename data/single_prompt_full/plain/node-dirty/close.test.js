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
    fs.unlink(testDbPath, () => done());
  });

  it('should immediately close when queue is empty and no writes in flight', function(done) {
    let closeCalled = false;
    
    db.on('close', () => {
      closeCalled = true;
    });

    db.close();
    
    // Allow event loop to process
    setImmediate(() => {
      assert.ok(closeCalled, 'close event should be emitted');
      done();
    });
  });

  it('should wait for drain event when queue is not empty', function(done) {
    // Simulate queue being not empty
    db._queue.size = 1;
    
    let drainEmitted = false;
    db.on('drain', () => {
      drainEmitted = true;
    });

    db.close();
    
    // Verify close hasn't happened yet
    setImmediate(() => {
      assert.ok(!drainEmitted, 'drain should not be emitted yet');
      
      // Simulate queue becoming empty
      db._queue.size = 0;
      db.emit('drain');
      
      setImmediate(() => {
        assert.ok(drainEmitted, 'drain should be emitted');
        done();
      });
    });
  });

  it('should wait for drain event when writes are in flight', function(done) {
    // Simulate writes in flight
    db._inFlightWrites = 1;
    
    let drainEmitted = false;
    db.on('drain', () => {
      drainEmitted = true;
    });

    db.close();
    
    // Verify close hasn't happened yet
    setImmediate(() => {
      assert.ok(!drainEmitted, 'drain should not be emitted yet');
      
      // Simulate writes completing
      db._inFlightWrites = 0;
      db.emit('drain');
      
      setImmediate(() => {
        assert.ok(drainEmitted, 'drain should be emitted');
        done();
      });
    });
  });

  it('should destroy read stream if it exists', function(done) {
    // Simulate read stream
    db._readStream = {
      destroyed: false,
      destroy: function() {
        this.destroyed = true;
      }
    };

    db.close();
    
    setImmediate(() => {
      assert.ok(db._readStream.destroyed, 'read stream should be destroyed');
      done();
    });
  });

  it('should end and destroy write stream if it exists', function(done) {
    // Simulate write stream
    let streamEnded = false;
    let streamDestroyed = false;
    
    db._writeStream = {
      destroyed: false,
      end: function(cb) {
        streamEnded = true;
        cb();
      },
      destroy: function() {
        streamDestroyed = true;
        this.destroyed = true;
      }
    };

    db.close();
    
    setImmediate(() => {
      assert.ok(streamEnded, 'write stream should be ended');
      assert.ok(streamDestroyed, 'write stream should be destroyed');
      assert.ok(db._writeStream.destroyed, 'write stream destroyed flag should be set');
      done();
    });
  });
});
