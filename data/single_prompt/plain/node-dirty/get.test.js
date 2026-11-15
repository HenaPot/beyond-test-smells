const assert = require('assert');
const Dirty = require('dirty');

describe('Dirty', function() {
  describe('#get()', function() {
    it('should return undefined for non-existent key', function() {
      const db = new Dirty();
      const result = db.get('nonexistent');
      assert.strictEqual(result, undefined);
    });

    it('should return the correct value for an existing key', function() {
      const db = new Dirty();
      const testKey = 'testKey';
      const testValue = 'testValue';
      
      // Manually set the data since we're testing get() in isolation
      db._data = new Map();
      db._data.set(testKey, testValue);
      
      const result = db.get(testKey);
      assert.strictEqual(result, testValue);
    });

    it('should return the most recent value when key is overwritten', function() {
      const db = new Dirty();
      const testKey = 'testKey';
      const value1 = 'value1';
      const value2 = 'value2';
      
      db._data = new Map();
      db._data.set(testKey, value1);
      db._data.set(testKey, value2);
      
      const result = db.get(testKey);
      assert.strictEqual(result, value2);
    });

    it('should handle different key types correctly', function() {
      const db = new Dirty();
      const testKey = 123;
      const testValue = 'numeric key';
      
      db._data = new Map();
      db._data.set(testKey, testValue);
      
      const result = db.get(testKey);
      assert.strictEqual(result, testValue);
    });
  });
});
