const assert = require('assert');
const dirty = require('dirty');
const { describe, it, before, after } = require('mocha');

describe('Dirty.prototype.update', function() {
  let db;

  before(function() {
    db = dirty('test.db');
  });

  after(function(done) {
    db.close();
    // Add cleanup code here if needed
    done();
  });

  it('should update an existing value using the updater function', function(done) {
    const key = 'testKey';
    const initialValue = { count: 5 };
    const updater = (value) => {
      value.count += 1;
      return value;
    };

    db.set(key, initialValue, (err) => {
      assert.ifError(err);

      db.update(key, updater, (err) => {
        assert.ifError(err);

        db.get(key, (err, value) => {
          assert.ifError(err);
          assert.deepStrictEqual(value, { count: 6 });
          done();
        });
      });
    });
  });

  it('should handle non-existent keys by passing undefined to updater', function(done) {
    const key = 'nonExistentKey';
    const updater = (value) => {
      if (value === undefined) {
        return { initialized: true };
      }
      return value;
    };

    db.update(key, updater, (err) => {
      assert.ifError(err);

      db.get(key, (err, value) => {
        assert.ifError(err);
        assert.deepStrictEqual(value, { initialized: true });
        done();
      });
    });
  });

  it('should propagate errors from the updater function', function(done) {
    const key = 'errorTestKey';
    const initialValue = 'some value';
    const errorMessage = 'Updater error';
    const updater = () => {
      throw new Error(errorMessage);
    };

    db.set(key, initialValue, (err) => {
      assert.ifError(err);

      db.update(key, updater, (err) => {
        assert.strictEqual(err.message, errorMessage);
        done();
      });
    });
  });

  it('should work with primitive values', function(done) {
    const key = 'primitiveKey';
    const initialValue = 10;
    const updater = (value) => value * 2;

    db.set(key, initialValue, (err) => {
      assert.ifError(err);

      db.update(key, updater, (err) => {
        assert.ifError(err);

        db.get(key, (err, value) => {
          assert.ifError(err);
          assert.strictEqual(value, 20);
          done();
        });
      });
    });
  });
});
