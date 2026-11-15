const dirty = require('dirty');
const assert = require('assert');
const { describe, it, beforeEach } = require('mocha');

describe('Dirty.prototype.size', function() {
  let db;

  beforeEach(function() {
    db = dirty(); // Create fresh instance for each test
  });

  it('should return 0 for a new Dirty instance', function() {
    assert.strictEqual(db.size(), 0);
  });

  it('should return correct count after adding items', function() {
    db.set('key1', 'value1');
    assert.strictEqual(db.size(), 1);
    
    db.set('key2', 'value2');
    assert.strictEqual(db.size(), 2);
  });

  it('should return updated count after removing items', function() {
    db.set('key1', 'value1');
    db.set('key2', 'value2');
    db.rm('key1');
    assert.strictEqual(db.size(), 1);
    
    db.rm('key2');
    assert.strictEqual(db.size(), 0);
  });

  it('should handle repeated additions to same key', function() {
    db.set('key1', 'value1');
    db.set('key1', 'value2'); // Overwrite
    assert.strictEqual(db.size(), 1); // Should still be 1
    
    db.rm('key1');
    assert.strictEqual(db.size(), 0);
  });

  it('should return 0 after clearing the database', function() {
    db.set('key1', 'value1');
    db.set('key2', 'value2');
    db.clear();
    assert.strictEqual(db.size(), 0);
  });
});
