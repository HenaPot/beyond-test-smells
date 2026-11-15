const assert = require('assert');
const dirty = require('dirty');
const { EventEmitter } = require('events');

describe('dirty.Dirty.prototype.close', function() {
  // Mock Dirty instance with minimal required properties
  function createMockDirty(options = {}) {
    const mock = new EventEmitter();
    mock._queue = {
      size: options.queueSize || 0
    };
    mock._inFlightWrites = options.inFlightWrites || 0;
    mock._readStream = options.readStream || null;
    mock._writeStream = options.writeStream || null;
    mock.close = dirty.Dirty.prototype.close.bind(mock);
    mock.once = EventEmitter.prototype.once.bind(mock);
    return mock;
  }

  it('should close immediately when nothing pending', function() {
    const mockReadStream = { destroy: function() {} };
    const mockWriteStream = { 
      end: function(cb) { cb(); },
      destroy: function() {} 
    };
    
    const db = createMockDirty({
      readStream: mockReadStream,
      writeStream: mockWriteStream
    });

    let readDestroyed = false;
    let writeDestroyed = false;
    let writeEnded = false;

    mockReadStream.destroy = () => { readDestroyed = true; };
    mockWriteStream.end = (cb) => { writeEnded = true; cb(); };
    mockWriteStream.destroy = () => { writeDestroyed = true; };

    db.close();

    assert.ok(readDestroyed, 'read stream should be destroyed');
    assert.ok(writeEnded, 'write stream should be ended');
    assert.ok(writeDestroyed, 'write stream should be destroyed');
  });

  it('should wait for drain event when writes are pending', function(done) {
    const db = createMockDirty({
      queueSize: 1,
      inFlightWrites: 0
    });

    let closed = false;
    const originalClose = db.close;
    db.close = function() {
      if (!closed) {
        closed = true;
        return originalClose.call(db);
      }
      done(); // Second call indicates drain handler worked
    };

    db.close();
    assert.ok(!closed, 'close should be deferred');
    db.emit('drain');
  });

  it('should handle case with no read stream', function() {
    const mockWriteStream = { 
      end: function(cb) { cb(); },
      destroy: function() {} 
    };
    
    const db = createMockDirty({
      writeStream: mockWriteStream
    });

    let writeEnded = false;
    mockWriteStream.end = (cb) => { writeEnded = true; cb(); };

    assert.doesNotThrow(() => db.close());
    assert.ok(writeEnded, 'write stream should still be closed');
  });

  it('should handle case with no write stream', function() {
    const mockReadStream = { destroy: function() {} };
    const db = createMockDirty({
      readStream: mockReadStream
    });

    let readDestroyed = false;
    mockReadStream.destroy = () => { readDestroyed = true; };

    assert.doesNotThrow(() => db.close());
    assert.ok(readDestroyed, 'read stream should still be destroyed');
  });

  it('should handle multiple close calls', function() {
    const db = createMockDirty();
    assert.doesNotThrow(() => {
      db.close();
      db.close();
    });
  });
});
