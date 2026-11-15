const assert = require('assert');
const dirty = require('dirty');

describe('dirty.Dirty.prototype.get', function() {
  let db;

  beforeEach(function() {
    db = dirty();
    // Setup test data
    db._data = new Map([
      ['existingKey', 'testValue'],
      ['', 'emptyKeyValue'],
      [123, 'numericKeyValue']
    ]);
  });

  it('should return value for existing key', function() {
    const result = db.get('existingKey');
    assert.strictEqual(result, 'testValue');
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
    assert.strictEqual(result, 'numericKeyValue');
  });

  it('should return undefined when key is undefined', function() {
    const result = db.get(undefined);
    assert.strictEqual(result, undefined);
  });

  it('should return undefined when key is null', function() {
    const result = db.get(null);
    assert.strictEqual(result, undefined);
  });

  it('should handle object keys (though Dirty typically uses strings)', function() {
    const keyObj = { some: 'object' };
    db._data.set(keyObj, 'objectKeyValue');
    const result = db.get(keyObj);
    assert.strictEqual(result, 'objectKeyValue');
  });
});
