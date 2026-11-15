const assert = require('assert');
const dirty = require('dirty');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('dirty.Dirty.prototype.update', function() {
  let db;

  beforeEach(function() {
    db = dirty();
  });

  afterEach(function(done) {
    db.close(done);
  });

  it('should update an existing value using the updater function', function(done) {
    const initialValue = { count: 5 };
    const key = 'testKey';
    
    db.set(key, initialValue, (err) => {
      if (err) return done(err);
      
      db.update(key, (value) => {
        value.count += 1;
        return value;
      }, (err) => {
        if (err) return done(err);
        
        db.get(key, (err, updatedValue) => {
          if (err) return done(err);
          
          assert.deepStrictEqual(updatedValue, { count: 6 });
          done();
        });
      });
    });
  });

  it('should create and update a new value when key does not exist', function(done) {
    const key = 'nonExistentKey';
    
    db.update(key, (value) => {
      // When key doesn't exist, value will be undefined
      return value === undefined ? { initialized: true } : value;
    }, (err) => {
      if (err) return done(err);
      
      db.get(key, (err, updatedValue) => {
        if (err) return done(err);
        
        assert.deepStrictEqual(updatedValue, { initialized: true });
        done();
      });
    });
  });

  it('should handle callback errors from the set operation', function(done) {
    // Force an error by using invalid key (empty string)
    db.update('', () => 'newValue', (err) => {
      assert(err instanceof Error);
      done();
    });
  });

  it('should pass through the callback error from set operation', function(done) {
    // Mock a failing set operation
    const originalSet = db.set;
    db.set = (key, value, cb) => cb(new Error('Forced error'));
    
    db.update('anyKey', () => 'value', (err) => {
      assert.strictEqual(err.message, 'Forced error');
      db.set = originalSet; // Restore original method
      done();
    });
  });

  it('should work with primitive values', function(done) {
    const key = 'primitiveKey';
    
    db.set(key, 10, (err) => {
      if (err) return done(err);
      
      db.update(key, (value) => value * 2, (err) => {
        if (err) return done(err);
        
        db.get(key, (err, updatedValue) => {
          if (err) return done(err);
          
          assert.strictEqual(updatedValue, 20);
          done();
        });
      });
    });
  });
});
