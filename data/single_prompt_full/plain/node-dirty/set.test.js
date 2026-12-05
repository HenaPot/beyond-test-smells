const assert = require('assert');
const dirty = require('dirty');
const { EventEmitter } = require('events');

describe('Dirty.prototype.set', function() {
  let db;

  beforeEach(function() {
    db = new dirty.Dirty();
    // Mock _data as a Map since the actual implementation might be different
    db._data = new Map();
    db._queue = new Map();
  });

  it('should set a key-value pair when val is defined', function() {
    db.set('key1', 'value1');
    assert.strictEqual(db._data.get('key1'), 'value1');
  });

  it('should delete the key when val is undefined', function() {
    db._data.set('key2', 'value2');
    db.set('key2', undefined);
    assert.strictEqual(db._data.has('key2'), false);
  });

  it('should call the callback immediately when path is not set', function(done) {
    let callbackCalled = false;
    db.set('key3', 'value3', function() {
      callbackCalled = true;
    });
    
    setImmediate(() => {
      assert.strictEqual(callbackCalled, true);
      done();
    });
  });

  it('should emit "drain" event when path is not set', function(done) {
    db.once('drain', function() {
      done();
    });
    db.set('key4', 'value4');
  });

  it('should queue the callback when path is set and call _flush', function() {
    db.path = '/test/path';
    const mockFlush = db._flush = function() {};
    let flushCalled = false;
    
    db._flush = function() {
      flushCalled = true;
      mockFlush.apply(this, arguments);
    };

    const callback = function() {};
    db.set('key5', 'value5', callback);
    
    assert.strictEqual(flushCalled, true);
    const callbacks = db._queue.get('key5');
    assert.strictEqual(callbacks.length, 1);
    assert.strictEqual(callbacks[0], callback);
  });

  it('should not add undefined callback to queue when path is set', function() {
    db.path = '/test/path';
    db.set('key6', 'value6');
    assert.strictEqual(db._queue.has('key6'), false);
  });

  it('should inherit from EventEmitter', function() {
    assert(db instanceof EventEmitter);
  });
});
