// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { humanReadableArgName } = require('/UT/dataset/commander.js/lib/argument.js');

// Helper function to create mock argument objects
function createMockArg(name, variadic = false, required = false) {
  return {
    name: () => name,
    variadic,
    required
  };
}

describe('humanReadableArgName', function() {
  // Test for a required argument with no variadic
  it('should return the correct format for required non-variadic arguments', function() {
    const arg = createMockArg('testArg', false, true);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '<testArg>');
  });

  // Test for an optional argument with no variadic
  it('should return the correct format for optional non-variadic arguments', function() {
    const arg = createMockArg('testArg', false, false);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '[testArg]');
  });

  // Test for a required argument with variadic
  it('should return the correct format for required variadic arguments', function() {
    const arg = createMockArg('testArg', true, true);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '<testArg...>');
  });

  // Test for an optional argument with variadic
  it('should return the correct format for optional variadic arguments', function() {
    const arg = createMockArg('testArg', true, false);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '[testArg...]');
  });

  // Test for edge cases with empty names
  it('should handle empty argument names correctly', function() {
    const arg = createMockArg('', false, true);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '<>');

    const argOptional = createMockArg('', false, false);
    const resultOptional = humanReadableArgName(argOptional);
    assert.strictEqual(resultOptional, '[]');
  });

  // Test for edge cases with undefined variadic and required properties
  it('should handle undefined variadic and required properties', function() {
    const arg = createMockArg('testArg');
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '[testArg]'); // Default should be optional and non-variadic
  });

  // Test with unexpected input types
  it('should handle unexpected input types gracefully', function() {
    const arg = createMockArg('testArg', NaN, null);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, '[testArg]'); // Default should be optional and non-variadic
  });

  // Test for large inputs
  it('should handle large input names', function() {
    const largeName = 'a'.repeat(1000);
    const arg = createMockArg(largeName, true, true);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, `<${largeName}...>`);
  });

  // Test for injection attack susceptibility
  it('should not be susceptible to injection attacks through argument names', function() {
    const maliciousName = '><script>alert("XSS")</script>';
    const arg = createMockArg(maliciousName, true, false);
    const result = humanReadableArgName(arg);
    assert.strictEqual(result, `[${maliciousName}...]`);
  });
});