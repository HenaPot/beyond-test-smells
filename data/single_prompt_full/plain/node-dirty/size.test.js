const assert = require('assert');
const dirty = require('dirty');

describe('Dirty', function() {
  describe('#size()', function() {
    it('should return 0 for a new empty database', function() {
      const db = dirty();
      assert.strictEqual(db.size(), 0);
    });

    it('should return the correct count after adding items', function() {
      const db = dirty();
      db.set('key1', 'value1');
      db.set('key2', 'value2');
      assert.strictEqual(db.size(), 2);
    });

    it('should return the correct count after removing items', function() {
      const db = dirty();
      db.set('key1', 'value1');
      db.set('key2', 'value2');
      db.rm('key1');
      assert.strictEqual(db.size(), 1);
    });

    it('should return 0 after clearing the database', function() {
      const db = dirty();
      db.set('key1', 'value1');
      db.set('key2', 'value2');
      db.clear();
      assert.strictEqual(db.size(), 0);
    });

    it('should not count duplicate keys multiple times', function() {
      const db = dirty();
      db.set('key1', 'value1');
      db.set('key1', 'value2');
      db.set('key1', 'value3');
      assert.strictEqual(db.size(), 1);
    });
  });
});
