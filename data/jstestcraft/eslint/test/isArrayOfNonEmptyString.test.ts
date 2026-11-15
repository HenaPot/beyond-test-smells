const assert = require('assert');
const path = require('path');

// Assuming `isNonEmptyString` is defined within the same module or you would import it properly 
function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

const { isArrayOfNonEmptyString } = require(path.join(__dirname, '/UT/dataset/eslint/lib/eslint/eslint-helpers.js'));

describe('isArrayOfNonEmptyString', function() {
  
  it('should return true for an array of non-empty strings', function() {
    assert.strictEqual(isArrayOfNonEmptyString(['a', 'b', 'c']), true);
  });

  it('should return false for an empty array', function() {
    assert.strictEqual(isArrayOfNonEmptyString([]), false);
  });

  it('should return false for an array with an empty string', function() {
    assert.strictEqual(isArrayOfNonEmptyString(['a', '', 'c']), false);
  });

  it('should return false for an array with non-string types', function() {
    assert.strictEqual(isArrayOfNonEmptyString(['a', 1, 'c']), false);
    assert.strictEqual(isArrayOfNonEmptyString(['a', null, 'c']), false);
    assert.strictEqual(isArrayOfNonEmptyString(['a', undefined, 'c']), false);
  });

  it('should return false for non-array inputs', function() {
    assert.strictEqual(isArrayOfNonEmptyString(null), false);
    assert.strictEqual(isArrayOfNonEmptyString(undefined), false);
    assert.strictEqual(isArrayOfNonEmptyString('a, b, c'), false);
    assert.strictEqual(isArrayOfNonEmptyString({}), false);
    assert.strictEqual(isArrayOfNonEmptyString(123), false);
  });

  it('should handle input with primitive boundary conditions', function() {
    assert.strictEqual(isArrayOfNonEmptyString(['a'.repeat(1000), 'b'.repeat(1000)]), true);
    assert.strictEqual(isArrayOfNonEmptyString(['']), false);
  });

  it('should handle falsy and truthy values comparing the boolean coercion', function() {
    assert.strictEqual(isArrayOfNonEmptyString([false, true]), false);
    assert.strictEqual(isArrayOfNonEmptyString(['true']), true);
  });
});