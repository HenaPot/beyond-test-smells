const assert = require('assert');
const dirty = require('dirty');

describe('dirty.Dirty.prototype.get', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Initialize with test data
    db._data = new Map([
      ['existingKey', 'value'],
      ['', 'emptyKeyValue'],
      [123, 'numericKey'],
      [null, 'nullKey']
    ]);
  });

  it('should return value for existing string key', function() {
    const result = db.get('existingKey');
    assert.strictEqual(result, 'value');
  });

  it('should return undefined for non-existent key', function() {
    const result = db.get('nonExistentKey');
    assert.strictEqual(result, undefined);
  });

  it('should handle empty string key', function() {
    const result = db.get('');
    assert.strictEqual(result, 'emptyKeyValue');
  });

  it('should handle numeric keys', function() {
    const result = db.get(123);
    assert.strictEqual(result, 'numericKey');
  });

  it('should handle null key', function() {
    const result = db.get(null);
    assert.strictEqual(result, 'nullKey');
  });

  it('should return undefined for undefined key', function() {
    const result = db.get(undefined);
    assert.strictEqual(result, undefined);
  });

  it('should throw if _data is not initialized', function() {
    db._data = null;
    assert.throws(() => db.get('someKey'), /Cannot read properties of null/);
  });
});
