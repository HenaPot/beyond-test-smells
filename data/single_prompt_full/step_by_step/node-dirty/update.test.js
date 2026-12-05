const assert = require('assert');
const dirty = require('dirty');
const { describe, it, beforeEach } = require('mocha');

describe('Dirty.prototype.update', function() {
  let db;

  beforeEach(function() {
    db = dirty();
  });

  it('should update existing key with new value', function(done) {
    db.set('foo', 'bar');
    db.update('foo', (current) => current + 'baz', function(err) {
      assert.ifError(err);
      assert.equal(db.get('foo'), 'barbaz');
      done();
    });
  });

  it('should handle non-existent keys by passing undefined to updater', function(done) {
    db.update('nonexistent', (current) => {
      assert.strictEqual(current, undefined);
      return 'new value';
    }, function(err) {
      assert.ifError(err);
      assert.equal(db.get('nonexistent'), 'new value');
      done();
    });
  });

  it('should store whatever value the updater returns', function(done) {
    const testObj = { a: 1 };
    db.update('obj', () => testObj, function(err) {
      assert.ifError(err);
      assert.strictEqual(db.get('obj'), testObj);
      done();
    });
  });

  it('should handle null/undefined keys', function(done) {
    db.update(null, () => 'value', function(err) {
      assert.ifError(err);
      assert.equal(db.get(null), 'value');
      done();
    });
  });

  it('should propagate errors from the updater function', function(done) {
    const testError = new Error('Updater error');
    db.update('key', () => { throw testError; }, function(err) {
      assert.strictEqual(err, testError);
      done();
    });
  });

  it('should require updater to be a function', function() {
    assert.throws(() => {
      db.update('key', 'not a function');
    }, /updater must be a function/);
  });

  it('should call callback when provided', function(done) {
    let callbackCalled = false;
    db.update('key', (current) => {
      assert.strictEqual(current, undefined);
      return 'value';
    }, function(err) {
      callbackCalled = true;
      assert.ifError(err);
    });

    // Callback should be async
    assert.strictEqual(callbackCalled, false);
    setTimeout(() => {
      assert.strictEqual(callbackCalled, true);
      done();
    }, 10);
  });
});
