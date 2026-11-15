const assert = require('assert');
const dirty = require('dirty');

describe('Dirty.prototype.forEach', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Set up test data
    db.set('key1', 'value1');
    db.set('key2', 'value2');
    db.set('key3', 'value3');
  });

  afterEach(function() {
    db.close();
  });

  it('should iterate over all key-value pairs', function() {
    const results = [];
    db.forEach((key, val) => {
      results.push({ key, val });
    });

    assert.strictEqual(results.length, 3);
    assert.deepStrictEqual(results, [
      { key: 'key1', val: 'value1' },
      { key: 'key2', val: 'value2' },
      { key: 'key3', val: 'value3' }
    ]);
  });

  it('should stop iteration when callback returns false', function() {
    const results = [];
    db.forEach((key, val) => {
      results.push({ key, val });
      if (key === 'key2') return false;
    });

    assert.strictEqual(results.length, 2);
    assert.deepStrictEqual(results, [
      { key: 'key1', val: 'value1' },
      { key: 'key2', val: 'value2' }
    ]);
  });

  it('should handle empty database', function() {
    const emptyDb = dirty();
    let called = false;
    
    emptyDb.forEach(() => {
      called = true;
    });

    assert.strictEqual(called, false);
    emptyDb.close();
  });

  it('should maintain correct order of iteration', function() {
    const keys = [];
    db.forEach((key) => {
      keys.push(key);
    });

    assert.deepStrictEqual(keys, ['key1', 'key2', 'key3']);
  });
});
