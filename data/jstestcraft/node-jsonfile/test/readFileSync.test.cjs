const assert = require('assert');
const { readFileSync } = require('/UT/dataset/node-jsonfile/index.js');

describe('Input validation', function() {
  it('should throw TypeError when file path is not a string', function() {
    assert.throws(
      () => readFileSync(null),
      {
        name: 'TypeError',
        message: /The "path" argument must be of type string or an instance of Buffer or URL/
      }
    );
    assert.throws(
      () => readFileSync(123),
      {
        name: 'TypeError',
        message: /The "path" argument must be of type string or an instance of Buffer or URL/
      }
    );
    assert.throws(
      () => readFileSync({}),
      {
        name: 'TypeError',
        message: /The "path" argument must be of type string or an instance of Buffer or URL/
      }
    );
  });

  it('should handle null options', function() {
    const testFilePath = '/UT/dataset/node-jsonfile/test/test.json'; // Assuming this path exists
    const result = readFileSync(testFilePath, null);
    assert.deepStrictEqual(result, { key: 'value' });
  });
});