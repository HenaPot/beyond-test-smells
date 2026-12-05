const assert = require('assert');
const dirty = require('dirty');
const { EventEmitter } = require('events');

describe('Dirty.prototype.set', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Clear any persistence-related properties for test isolation
    db.path = null;
    db._data = new Map();
    db._queue = new Map();
  });

  it('should set a key-value pair', function(done) {
    db.set('foo', 'bar', function() {
      assert.strictEqual(db._data.get('foo'), 'bar');
      done();
    });
  });

  it('should delete key when value is undefined', function(done) {
    db.set('foo', 'bar');
    db.set('foo', undefined, function() {
      assert.strictEqual(db._data.has('foo'), false);
      done();
    });
  });

  it('should work without callback', function() {
    assert.doesNotThrow(() => {
      db.set('foo', 'bar');
      db.set('foo', undefined);
    });
  });

  it('should emit drain event after operation', function(done) {
    db.once('drain', () => {
      assert.strictEqual(db._data.get('test'), 123);
      done();
    });
    db.set('test', 123);
  });

  it('should handle multiple callbacks for same key', function(done) {
    let callbackCount = 0;
    const callback = () => {
      callbackCount++;
      if (callbackCount === 2) done();
    };

    db.set('multi', 'val1', callback);
    db.set('multi', 'val2', callback);
  });

  it('should queue writes when path exists', function() {
    db.path = '/tmp/test.db';
    db.set('queued', 'value');
    assert.strictEqual(db._queue.has('queued'), true);
    assert.strictEqual(db._queue.get('queued').length, 1);
  });

  it('should handle null values correctly', function(done) {
    db.set('nullkey', null, function() {
      assert.strictEqual(db._data.get('nullkey'), null);
      done();
    });
  });

  it('should maintain instance of EventEmitter', function() {
    assert(db instanceof EventEmitter);
  });
});
