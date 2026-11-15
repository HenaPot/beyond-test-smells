const assert = require('assert');
const dirty = require('dirty');
const Dirty = dirty.Dirty;

describe('Dirty.prototype.rm', function() {
  let db;

  beforeEach(function() {
    db = new Dirty();
    // Setup initial data
    db.set('existingKey', 'value');
    db.set('otherKey', 'otherValue');
  });

  it('should remove an existing key by setting to undefined', function(done) {
    db.rm('existingKey', function() {
      assert.strictEqual(db.get('existingKey'), undefined);
      // Verify other keys remain
      assert.strictEqual(db.get('otherKey'), 'otherValue');
      done();
    });
  });

  it('should work with non-existent keys', function(done) {
    db.rm('nonExistentKey', function() {
      assert.strictEqual(db.get('nonExistentKey'), undefined);
      done();
    });
  });

  it('should work without a callback', function() {
    assert.doesNotThrow(() => {
      db.rm('existingKey');
      assert.strictEqual(db.get('existingKey'), undefined);
    });
  });

  it('should handle empty string keys', function(done) {
    db.set('', 'emptyKeyValue');
    db.rm('', function() {
      assert.strictEqual(db.get(''), undefined);
      done();
    });
  });

  it('should throw for non-string keys', function() {
    assert.throws(() => db.rm(null));
    assert.throws(() => db.rm(undefined));
    assert.throws(() => db.rm(123));
    assert.throws(() => db.rm({}));
  });

  it('should throw if callback is not a function', function() {
    assert.throws(() => db.rm('key', 'not a function'));
    assert.throws(() => db.rm('key', 123));
    assert.throws(() => db.rm('key', {}));
  });
});
