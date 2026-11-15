const assert = require('assert');
const { stringify } = require('/UT/dataset/node-jsonfile/utils.js');

describe('stringify', function() {
  it('should stringify a simple object with default options', function() {
    const obj = { a: 1, b: 2 };
    const result = stringify(obj);
    assert.strictEqual(result, '{\n  "a": 1,\n  "b": 2\n}\n');
  });

  it('should handle undefined input', function() {
    assert.throws(() => {
      stringify(undefined);
    }, {
      name: 'TypeError',
      message: "Cannot read properties of undefined (reading 'replace')"
    });
  });

  it('should work with undefined options', function() {
    const obj = { a: 1 };
    const result = stringify(obj, undefined);
    assert.strictEqual(result, '{\n  "a": 1\n}\n');
  });

  it('should work with null options', function() {
    assert.throws(() => {
      stringify({ a: 1 }, null);
    }, {
      name: 'TypeError',
      message: "Cannot read properties of null (reading 'EOL')"
    });
  });

  it('should handle empty object', function() {
    const result = stringify({});
    assert.strictEqual(result, '{}\n');
  });

  it('should handle null input', function() {
    const result = stringify(null);
    assert.strictEqual(result, 'null\n');
  });
});