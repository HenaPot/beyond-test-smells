const assert = require('assert');
const dirty = require('dirty');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('dirty.Dirty.prototype.rm', function() {
  let db;

  beforeEach(function() {
    db = dirty();
  });

  afterEach(function(done) {
    db.close(done);
  });

  it('should remove an existing key by setting it to undefined', function(done) {
    const key = 'testKey';
    const value = 'testValue';

    db.set(key, value, (err) => {
      assert.ifError(err);
      
      db.get(key, (err, val) => {
        assert.ifError(err);
        assert.strictEqual(val, value);
        
        db.rm(key, (err) => {
          assert.ifError(err);
          
          db.get(key, (err, val) => {
            assert.ifError(err);
            assert.strictEqual(val, undefined);
            done();
          });
        });
      });
    });
  });

  it('should call callback when removing non-existent key', function(done) {
    const nonExistentKey = 'nonExistentKey';
    
    db.rm(nonExistentKey, (err) => {
      assert.ifError(err);
      
      db.get(nonExistentKey, (err, val) => {
        assert.ifError(err);
        assert.strictEqual(val, undefined);
        done();
      });
    });
  });

  it('should handle callback errors properly', function(done) {
    const key = 'testKey';
    const value = 'testValue';
    
    // Force an error by passing a non-function callback
    assert.throws(() => {
      db.rm(key, 'not a function');
    }, {
      name: 'Error',
      message: 'Callback must be a function'
    });

    // Test with actual callback after forced error
    db.set(key, value, (err) => {
      assert.ifError(err);
      
      db.rm(key, (err) => {
        assert.ifError(err);
        done();
      });
    });
  });

  it('should work without a callback', function(done) {
    const key = 'testKey';
    const value = 'testValue';
    
    db.set(key, value, (err) => {
      assert.ifError(err);
      
      db.rm(key); // No callback provided
      
      // Need to give it a moment to process
      setTimeout(() => {
        db.get(key, (err, val) => {
          assert.ifError(err);
          assert.strictEqual(val, undefined);
          done();
        });
      }, 50);
    });
  });
});
