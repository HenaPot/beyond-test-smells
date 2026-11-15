const assert = require('assert');
const dirty = require('dirty');

describe('dirty.Dirty.prototype.size', function() {
  let db;

  beforeEach(function() {
    db = dirty(); // Create a new Dirty instance for each test
  });

  afterEach(function() {
    db.close(); // Clean up after each test
  });

  it('should return 0 for an empty database', function() {
    assert.strictEqual(db.size(), 0);
  });

  it('should return the correct count after adding items', function() {
    db.set('key1', 'value1');
    assert.strictEqual(db.size(), 1);
    
    db.set('key2', 'value2');
    assert.strictEqual(db.size(), 2);
  });

  it('should return the correct count after removing items', function() {
    db.set('key1', 'value1');
    db.set('key2', 'value2');
    assert.strictEqual(db.size(), 2);
    
    db.rm('key1');
    assert.strictEqual(db.size(), 1);
    
    db.rm('key2');
    assert.strictEqual(db.size(), 0);
  });

  it('should not decrease size when removing non-existent key', function() {
    db.set('key1', 'value1');
    assert.strictEqual(db.size(), 1);
    
    db.rm('non-existent');
    assert.strictEqual(db.size(), 1);
  });

  it('should update size when overwriting existing key', function() {
    db.set('key1', 'value1');
    assert.strictEqual(db.size(), 1);
    
    db.set('key1', 'value2'); // Overwrite
    assert.strictEqual(db.size(), 1);
  });

  it('should return 0 after clearing the database', function() {
    db.set('key1', 'value1');
    db.set('key2', 'value2');
    assert.strictEqual(db.size(), 2);
    
    db.clear();
    assert.strictEqual(db.size(), 0);
  });
});
