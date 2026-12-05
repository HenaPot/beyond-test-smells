const dirty = require('dirty');
const assert = require('assert');
const { describe, it, beforeEach } = require('mocha');

describe('Dirty.prototype.get', function() {
  let db;

  beforeEach(function() {
    db = dirty();
  });

  it('should return undefined for non-existent key', function() {
    assert.strictEqual(db.get('nonexistent'), undefined);
  });

  it('should return the value for an existing key', function() {
    const key = 'testKey';
    const value = 'testValue';
    db._data.set(key, value);
    assert.strictEqual(db.get(key), value);
  });

  it('should return the most recent value when key is updated', function() {
    const key = 'updateKey';
    const initialValue = 'initial';
    const updatedValue = 'updated';
    
    db._data.set(key, initialValue);
    assert.strictEqual(db.get(key), initialValue);
    
    db._data.set(key, updatedValue);
    assert.strictEqual(db.get(key), updatedValue);
  });

  it('should handle various value types correctly', function() {
    const testCases = [
      { key: 'string', value: 'hello world' },
      { key: 'number', value: 42 },
      { key: 'boolean', value: true },
      { key: 'object', value: { a: 1, b: 2 } },
      { key: 'array', value: [1, 2, 3] },
      { key: 'null', value: null },
      { key: 'undefined', value: undefined }
    ];

    testCases.forEach(({ key, value }) => {
      db._data.set(key, value);
      assert.deepStrictEqual(db.get(key), value);
    });
  });
});
