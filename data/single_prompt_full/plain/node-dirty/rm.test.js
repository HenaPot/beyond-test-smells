const assert = require('assert');
const dirty = require('dirty');
const { describe, it, before, after } = require('mocha');

describe('dirty.Dirty.prototype.rm', function() {
  let db;

  before(function() {
    db = dirty('test.db');
  });

  after(function(done) {
    db.close();
    // Add any additional cleanup here if needed
    done();
  });

  it('should remove a key by setting it to undefined', function(done) {
    const testKey = 'keyToRemove';
    const testValue = 'valueToRemove';

    db.set(testKey, testValue, (err) => {
      assert.ifError(err);

      db.get(testKey, (err, value) => {
        assert.ifError(err);
        assert.strictEqual(value, testValue);

        db.rm(testKey, (err) => {
          assert.ifError(err);

          db.get(testKey, (err, value) => {
            assert.ifError(err);
            assert.strictEqual(value, undefined);
            done();
          });
        });
      });
    });
  });

  it('should call callback when removing a non-existent key', function(done) {
    const nonExistentKey = 'nonExistentKey';

    db.get(nonExistentKey, (err, value) => {
      assert.ifError(err);
      assert.strictEqual(value, undefined);

      db.rm(nonExistentKey, (err) => {
        assert.ifError(err);
        done();
      });
    });
  });

  it('should handle callback when not provided', function() {
    const testKey = 'keyWithoutCallback';
    assert.doesNotThrow(() => {
      db.rm(testKey);
    });
  });
});
