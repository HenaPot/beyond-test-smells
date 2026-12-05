const assert = require('assert');
const dirty = require('dirty');
const Dirty = dirty.Dirty;

describe('Dirty.prototype.rm', function() {
  let db;

  beforeEach(function() {
    db = new Dirty();
    // Set up some initial data
    db.set('existingKey', 'value');
    db.set('anotherKey', 123);
  });

  afterEach(function() {
    db.close();
  });

  it('should remove an existing key by setting it to undefined', function(done) {
    db.rm('existingKey', function(err) {
      assert.ifError(err);
      assert.strictEqual(db.get('existingKey'), undefined);
      done();
    });
  });

  it('should call the callback when complete', function(done) {
    let callbackCalled = false;
    db.rm('existingKey', function(err) {
      callbackCalled = true;
      assert.ifError(err);
      done();
    });
    assert.ok(!callbackCalled, 'callback should be async');
  });

  it('should work when no callback is provided', function() {
    assert.doesNotThrow(() => {
      db.rm('existingKey');
    });
    assert.strictEqual(db.get('existingKey'), undefined);
  });

  it('should handle non-existent keys gracefully', function(done) {
    db.rm('nonExistentKey', function(err) {
      assert.ifError(err);
      assert.strictEqual(db.get('nonExistentKey'), undefined);
      done();
    });
  });

  it('should handle empty string keys', function(done) {
    db.set('', 'emptyKeyValue');
    db.rm('', function(err) {
      assert.ifError(err);
      assert.strictEqual(db.get(''), undefined);
      done();
    });
  });

  it('should throw if key is not a string', function() {
    assert.throws(() => db.rm(null), /key must be a string/);
    assert.throws(() => db.rm(123), /key must be a string/);
    assert.throws(() => db.rm({}), /key must be a string/);
    assert.throws(() => db.rm(undefined), /key must be a string/);
  });
});
