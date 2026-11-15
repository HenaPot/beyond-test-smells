// Import the function under test
const convertNameToLowerCaseTrim = require('/UT/dataset/github-readme-stats/src/common/utils.js');

// Import the assert module for assertions
const assert = require('assert');

// Describe the test suite for the function
describe('convertNameToLowerCaseTrim', function() {
  
  // Test case for normal input
  it('should convert name to lower case and trim spaces', function() {
    const input = '  John Doe  ';
    const expected = 'john doe';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for already lowercased and trimmed input
  it('should handle already lowercased and trimmed input', function() {
    const input = 'jane doe';
    const expected = 'jane doe';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for input with upper case
  it('should convert upper case characters to lower case', function() {
    const input = 'JANE DOE';
    const expected = 'jane doe';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for input with leading and trailing spaces
  it('should trim leading and trailing spaces', function() {
    const input = '   john smith   ';
    const expected = 'john smith';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for empty string
  it('should return an empty string when input is an empty string', function() {
    const input = '';
    const expected = '';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for null input
  it('should throw error when input is null', function() {
    assert.throws(() => convertNameToLowerCaseTrim(null), /TypeError/);
  });

  // Test case for undefined input
  it('should throw error when input is undefined', function() {
    assert.throws(() => convertNameToLowerCaseTrim(undefined), /TypeError/);
  });

  // Test case for non-string input
  it('should throw error when input is not a string', function() {
    assert.throws(() => convertNameToLowerCaseTrim(123), /TypeError/);
    assert.throws(() => convertNameToLowerCaseTrim({ name: 'John' }), /TypeError/);
    assert.throws(() => convertNameToLowerCaseTrim(['John']), /TypeError/);
  });

  // Test case for large input string
  it('should handle large input string without performance issues', function() {
    const input = 'A'.repeat(10000);
    const expected = 'a'.repeat(10000);
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for input with special characters
  it('should handle input with special characters', function() {
    const input = '  !@#$%^&*()_+[]{}|;:,.<>?  ';
    const expected = '!@#$%^&*()_+[]{}|;:,.<>?';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test case for input with international characters
  it('should handle input with international characters', function() {
    const input = '  João  ';
    const expected = 'joão';
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, expected);
  });

  // Test for memory exhaustion (DoS testing)
  it('should not cause memory exhaustion with excessive input', function() {
    const input = 'Z'.repeat(1e6);
    const result = convertNameToLowerCaseTrim(input);
    assert.strictEqual(result, 'z'.repeat(1e6));
  });

});