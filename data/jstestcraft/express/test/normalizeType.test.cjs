// Test file: /UT/dataset/express/test/utils.test.js

const assert = require('assert');
const mime = require('mime-types');
const { normalizeType } = require('/UT/dataset/express/lib/utils.js');

describe('normalizeType', function () {
  // Test when `type` contains a '/'
  it('should return the result of acceptParams when type contains a forward slash', function () {
    const type = 'text/html; charset=utf-8';
    
    // Mock function to simulate acceptParams behavior
    function acceptParams(type) {
      return { value: 'text/html', params: { charset: 'utf-8' } };
    }

    const result = acceptParams(type);
    
    assert.deepStrictEqual(normalizeType(type), result);
  });

  // Test when `type` does not contain a '/'
  it('should return mime type with application/octet-stream as default if not found', function () {
    const type = 'unknown-type';
    const expectedResult = { value: 'application/octet-stream', params: {} };
    
    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  it('should return correct mime type from mime.lookup if type is known', function () {
    const type = 'html';
    const expectedResult = { value: mime.lookup(type), params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  // Edge cases
  it('should return default mime type for empty string', function () {
    const type = '';
    const expectedResult = { value: 'application/octet-stream', params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  it('should return default mime type for null', function () {
    const type = null;
    const expectedResult = { value: 'application/octet-stream', params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  it('should return default mime type for undefined', function () {
    const type = undefined;
    const expectedResult = { value: 'application/octet-stream', params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  it('should return default mime type for non-string type', function () {
    const type = 12345;
    const expectedResult = { value: 'application/octet-stream', params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  // Test behavior with special characters and path traversal inputs
  it('should handle types with special characters gracefully', function () {
    const type = 'text/html<script>alert(1)</script>';
    const expectedResult = { value: 'application/octet-stream', params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });

  it('should handle path traversal-like types', function () {
    const type = '../../../etc/passwd';
    const expectedResult = { value: 'application/octet-stream', params: {} };

    assert.deepStrictEqual(normalizeType(type), expectedResult);
  });
});