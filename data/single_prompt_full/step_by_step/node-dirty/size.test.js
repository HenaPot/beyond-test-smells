const assert = require('assert');
const dirty = require('dirty');

describe('dirty.Dirty.prototype.size', function() {
  beforeEach(function() {
    this.db = new dirty.Dirty();
  });

  it('should return 0 for empty database', function() {
    assert.strictEqual(this.db.size(), 0);
  });

  it('should return 1 after adding one item', function() {
    this.db.set('key1', 'value1');
    assert.strictEqual(this.db.size(), 1);
  });

  it('should return correct count for multiple items', function() {
    this.db.set('key1', 'value1');
    this.db.set('key2', 'value2');
    this.db.set('key3', 'value3');
    assert.strictEqual(this.db.size(), 3);
  });

  it('should return number type', function() {
    this.db.set('key1', 'value1');
    assert.strictEqual(typeof this.db.size(), 'number');
  });

  it('should decrement after removing items', function() {
    this.db.set('key1', 'value1');
    this.db.set('key2', 'value2');
    this.db.remove('key1');
    assert.strictEqual(this.db.size(), 1);
  });

  it('should handle duplicate sets correctly', function() {
    this.db.set('key1', 'value1');
    this.db.set('key1', 'value2'); // overwrite
    assert.strictEqual(this.db.size(), 1);
  });
});
