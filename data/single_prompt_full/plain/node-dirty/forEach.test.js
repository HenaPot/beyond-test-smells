const assert = require('assert');
const dirty = require('dirty');
const { describe, it, beforeEach } = require('mocha');

describe('dirty.Dirty.prototype.forEach', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Clear and initialize test data before each test
    db._data = new Map();
    db.set('key1', 'value1');
    db.set('key2', 'value2');
    db.set('key3', 'value3');
  });

  it('should iterate over all key-value pairs', function() {
    const result = [];
    db.forEach((key, val) => {
      result.push({ key, val });
    });

    assert.strictEqual(result.length, 3);
    assert.deepStrictEqual(result, [
      { key: 'key1', val: 'value1' },
      { key: 'key2', val: 'value2' },
      { key: 'key3', val: 'value3' }
    ]);
  });

  it('should stop iteration when callback returns false', function() {
    const result = [];
    db.forEach((key, val) => {
      result.push({ key, val });
      if (key === 'key2') return false;
    });

    assert.strictEqual(result.length, 2);
    assert.deepStrictEqual(result, [
      { key: 'key1', val: 'value1' },
      { key: 'key2', val: 'value2' }
    ]);
  });

  it('should handle empty database', function() {
    db._data = new Map(); // Clear the data
    const result = [];
    db.forEach((key, val) => {
      result.push({ key, val });
    });

    assert.strictEqual(result.length, 0);
  });

  it('should pass the correct context to callback', function() {
    const context = { test: true };
    let callbackContext;
    
    db.forEach(function(key, val) {
      callbackContext = this;
    }, context);

    assert.strictEqual(callbackContext, context);
  });

  it('should maintain original data integrity', function() {
    const originalData = new Map(db._data);
    db.forEach((key, val) => {
      // Try to modify (shouldn't affect original data)
      val = 'modified';
    });

    assert.deepStrictEqual(db._data, originalData);
  });
});
