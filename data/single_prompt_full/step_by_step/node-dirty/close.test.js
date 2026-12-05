const assert = require('assert');
const dirty = require('dirty');
const { EventEmitter } = require('events');

describe('Dirty.prototype.close', function() {
  let Dirty;
  let db;

  beforeEach(function() {
    Dirty = dirty.Dirty;
    db = new Dirty();
    
    // Mock required properties
    db._queue = {
      size: 0
    };
    db._inFlightWrites = 0;
    db._readStream = null;
    db._writeStream = null;
    
    // Make db an EventEmitter for 'drain' event
    Object.setPrototypeOf(db, EventEmitter.prototype);
  });

  it('should close immediately with no pending operations or streams', function() {
    const result = db.close();
    assert.strictEqual(result, undefined);
    assert.strictEqual(db._readStream, null);
    assert.strictEqual(db._writeStream, null);
  });

  it('should wait for drain event when there are pending operations', function() {
    // Set up pending operations
    db._queue.size = 1;
    db._inFlightWrites = 1;
    
    let drainCalled = false;
    db.once('drain', () => {
      drainCalled = true;
    });
    
    db.close();
    
    // Shouldn't close immediately
    assert.strictEqual(drainCalled, false);
    
    // Simulate operations completing
    db._queue.size = 0;
    db._inFlightWrites = 0;
    db.emit('drain');
    
    assert.strictEqual(drainCalled, true);
  });

  it('should destroy read stream if present', function() {
    let destroyed = false;
    db._readStream = {
      destroy: function() {
        destroyed = true;
      }
    };
    
    db.close();
    assert.strictEqual(destroyed, true);
  });

  it('should end and destroy write stream if present', function(done) {
    let ended = false;
    let destroyed = false;
    
    db._writeStream = {
      end: function(cb) {
        ended = true;
        cb();
      },
      destroy: function() {
        destroyed = true;
      }
    };
    
    db.close();
    
    process.nextTick(() => {
      assert.strictEqual(ended, true);
      assert.strictEqual(destroyed, true);
      done();
    });
  });

  it('should handle both read and write streams', function(done) {
    let readDestroyed = false;
    let writeEnded = false;
    let writeDestroyed = false;
    
    db._readStream = {
      destroy: function() {
        readDestroyed = true;
      }
    };
    
    db._writeStream = {
      end: function(cb) {
        writeEnded = true;
        cb();
      },
      destroy: function() {
        writeDestroyed = true;
      }
    };
    
    db.close();
    
    process.nextTick(() => {
      assert.strictEqual(readDestroyed, true);
      assert.strictEqual(writeEnded, true);
      assert.strictEqual(writeDestroyed, true);
      done();
    });
  });

  it('should not fail when called multiple times', function() {
    assert.doesNotThrow(() => {
      db.close();
      db.close();
    });
  });
});
