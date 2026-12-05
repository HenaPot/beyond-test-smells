const assert = require('assert');
const dirty = require('dirty');

describe('Dirty.prototype.forEach', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Clear and populate with test data
    db._data = new Map();
    db._data.set('key1', 'value1');
    db._data.set('key2', 'value2');
    db._data.set('key3', 'value3');
  });

  it('should iterate over all key-value pairs', function() {
    const keys = [];
    const values = [];

    db.forEach((key, val) => {
      keys.push(key);
      values.push(val);
    });

    assert.deepStrictEqual(keys, ['key1', 'key2', 'key3']);
    assert.deepStrictEqual(values, ['value1', 'value2', 'value3']);
  });

  it('should terminate early when callback returns false', function() {
    const keys = [];
    const values = [];

    db.forEach((key, val) => {
      keys.push(key);
      values.push(val);
      if (key === 'key2') return false;
    });

    assert.deepStrictEqual(keys, ['key1', 'key2']);
    assert.deepStrictEqual(values, ['value1', 'value2']);
  });

  it('should work with empty data', function() {
    db._data = new Map();
    let called = false;

    db.forEach(() => {
      called = true;
    });

    assert.strictEqual(called, false);
  });

  it('should throw if callback is not a function', function() {
    assert.throws(() => db.forEach(), TypeError);
    assert.throws(() => db.forEach(null), TypeError);
    assert.throws(() => db.forEach('not a function'), TypeError);
    assert.throws(() => db.forEach(123), TypeError);
  });

  it('should support modifying external state', function() {
    const state = { count: 0 };
    
    db.forEach((key, val) => {
      state.count += 1;
      state[key] = val;
    });

    assert.strictEqual(state.count, 3);
    assert.strictEqual(state.key1, 'value1');
    assert.strictEqual(state.key2, 'value2');
    assert.strictEqual(state.key3, 'value3');
  });

  it('should handle different value types', function() {
    db._data.set('num', 42);
    db._data.set('bool', true);
    db._data.set('obj', { a: 1 });

    const results = {};
    db.forEach((key, val) => {
      results[key] = val;
    });

    assert.strictEqual(results.num, 42);
    assert.strictEqual(results.bool, true);
    assert.deepStrictEqual(results.obj, { a: 1 });
  });
});
