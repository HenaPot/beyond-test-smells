const assert = require('assert');
const dirty = require('dirty');
const { EventEmitter } = require('events');

describe('Dirty.prototype.set', function() {
  let db;

  beforeEach(function() {
    db = new dirty.Dirty();
    // Mock _flush to prevent actual file operations
    db._flush = function() {
      const key = this._queue.keys().next().value;
      const cbs = this._queue.get(key) || [];
      this._queue.delete(key);
      cbs.forEach(cb => cb());
      this.emit('drain');
    };
  });

  it('should set a key-value pair', function() {
    db.set('foo', 'bar');
    assert.strictEqual(db._data.get('foo'), 'bar');
  });

  it('should delete the key when value is undefined', function() {
    db._data.set('foo', 'bar');
    db.set('foo', undefined);
    assert.strictEqual(db._data.has('foo'), false);
  });

  it('should execute callback immediately when no path is set', function(done) {
    const dbNoPath = new dirty.Dirty();
    dbNoPath.set('foo', 'bar', function() {
      assert.strictEqual(dbNoPath._data.get('foo'), 'bar');
      done();
    });
  });

  it('should queue and execute callbacks when path is set', function(done) {
    db.path = '/tmp/test.db'; // Mock path to trigger queue behavior
    let callbackCalled = false;
    
    db.set('foo', 'bar', function() {
      callbackCalled = true;
      assert.strictEqual(db._data.get('foo'), 'bar');
    });

    db.set('foo', 'baz', function() {
      assert(callbackCalled, 'First callback should have been called');
      assert.strictEqual(db._data.get('foo'), 'baz');
      done();
    });
  });

  it('should emit drain event after operation', function(done) {
    db.path = '/tmp/test.db'; // Mock path to trigger queue behavior
    db.once('drain', function() {
      done();
    });
    db.set('foo', 'bar');
  });

  it('should handle multiple callbacks for the same key', function(done) {
    db.path = '/tmp/test.db'; // Mock path to trigger queue behavior
    let callbackCount = 0;
    
    const callback = function() {
      callbackCount++;
      if (callbackCount === 2) {
        done();
      }
    };

    db.set('foo', 'bar', callback);
    db.set('foo', 'baz', callback);
  });

  it('should work without callback parameter', function() {
    assert.doesNotThrow(() => {
      db.set('foo', 'bar');
      db.set('foo', undefined);
    });
  });
});
