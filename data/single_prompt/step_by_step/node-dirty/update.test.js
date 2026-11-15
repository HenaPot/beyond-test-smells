const dirty = require('dirty');
const assert = require('assert');
const { describe, it, beforeEach } = require('mocha');

describe('dirty.Dirty.prototype.update', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Clear db between tests
    db._store = {};
  });

  it('should update existing value using updater function', function(done) {
    db.set('name', 'Alice');
    db.update('name', (val) => val.toUpperCase(), function(err) {
      assert.ifError(err);
      assert.strictEqual(db.get('name'), 'ALICE');
      done();
    });
  });

  it('should handle non-existent keys by passing undefined to updater', function(done) {
    db.update('missing', (val) => {
      assert.strictEqual(val, undefined);
      return 'default';
    }, function(err) {
      assert.ifError(err);
      assert.strictEqual(db.get('missing'), 'default');
      done();
    });
  });

  it('should throw when updater is not a function', function() {
    assert.throws(
      () => db.update('key', 'not a function'),
      TypeError
    );
  });

  it('should not throw when callback is not a function', function() {
    assert.doesNotThrow(
      () => db.update('key', (val) => val, 'not a function')
    );
  });

  it('should propagate errors thrown by updater function', function() {
    assert.throws(
      () => db.update('key', () => { throw new Error('Updater error'); }),
      /Updater error/
    );
  });

  it('should work with complex objects', function(done) {
    const obj = { a: 1, b: 2 };
    db.set('obj', obj);
    
    db.update('obj', (val) => {
      val.c = 3;
      return val;
    }, function(err) {
      assert.ifError(err);
      assert.deepStrictEqual(db.get('obj'), { a: 1, b: 2, c: 3 });
      done();
    });
  });

  it('should call the callback after update', function(done) {
    let callbackCalled = false;
    db.update('test', (val) => 'value', () => {
      callbackCalled = true;
      assert.ok(callbackCalled);
      done();
    });
  });
});
