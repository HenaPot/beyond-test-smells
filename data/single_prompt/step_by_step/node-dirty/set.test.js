const assert = require('assert');
const dirty = require('dirty');
const { EventEmitter } = require('events');

describe('dirty.Dirty.prototype.set', function() {
  let db;

  beforeEach(function() {
    db = new dirty.Dirty();
    // Mock _data since it's normally created in constructor
    db._data = new Map();
    db._queue = new Map();
  });

  it('should set a key-value pair in _data', function() {
    db.set('name', 'Alice');
    assert.strictEqual(db._data.get('name'), 'Alice');
  });

  it('should delete key when value is undefined', function() {
    db._data.set('age', 30);
    db.set('age', undefined);
    assert.strictEqual(db._data.has('age'), false);
  });

  it('should execute callback immediately when no path is set', function(done) {
    let callbackCalled = false;
    db.set('city', 'Paris', () => {
      callbackCalled = true;
    });
    
    setImmediate(() => {
      assert.strictEqual(callbackCalled, true);
      done();
    });
  });

  it('should queue callback when path is set', function(done) {
    db.path = '/tmp/test.db'; // Fake path to trigger queue behavior
    let callbackCalled = false;
    
    db.set('country', 'France', () => {
      callbackCalled = true;
    });
    
    // Verify callback was queued but not called yet
    assert.strictEqual(callbackCalled, false);
    assert.strictEqual(db._queue.get('country').length, 1);
    
    // Mock _flush to complete the test
    db._flush = () => {
      setImmediate(() => {
        assert.strictEqual(callbackCalled, true);
        done();
      });
    };
  });

  it('should support multiple callbacks for same key', function(done) {
    db.path = '/tmp/test.db';
    let callbacksCalled = 0;
    
    const callback = () => callbacksCalled++;
    db.set('multi', 'test', callback);
    db.set('multi', 'test', callback);
    
    assert.strictEqual(db._queue.get('multi').length, 2);
    
    db._flush = () => {
      setImmediate(() => {
        assert.strictEqual(callbacksCalled, 2);
        done();
      });
    };
  });

  it('should emit drain event after operation', function(done) {
    const dbWithEvents = new EventEmitter();
    dbWithEvents._data = new Map();
    dbWithEvents._queue = new Map();
    dbWithEvents.set = dirty.Dirty.prototype.set.bind(dbWithEvents);
    
    dbWithEvents.on('drain', () => done());
    dbWithEvents.set('event', 'test');
  });

  it('should handle null/undefined keys', function() {
    db.set(null, 'value');
    assert.strictEqual(db._data.get(null), 'value');
    
    db.set(undefined, 'value');
    assert.strictEqual(db._data.get(undefined), 'value');
  });

  it('should not throw when callback is not a function', function() {
    assert.doesNotThrow(() => {
      db.set('safe', 'test', 'not a function');
    });
  });
});
