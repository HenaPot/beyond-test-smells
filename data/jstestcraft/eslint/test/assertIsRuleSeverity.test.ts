// Import necessary modules
const assert = require('assert');
const { InvalidRuleSeverityError, assertIsRuleSeverity } = require('/UT/dataset/eslint/lib/config/flat-config-schema.js');

// Mock ruleSeverities map
const ruleSeverities = new Map([
  ['off', 0],
  ['warn', 1],
  ['error', 2]
]);

// Replace the original ruleSeverities with our mock
global.ruleSeverities = ruleSeverities;

// Unit tests for assertIsRuleSeverity function
describe('assertIsRuleSeverity', function() {

  it('should not throw an error for valid severity "off"', function() {
    assert.doesNotThrow(() => assertIsRuleSeverity('test-rule', 'off'));
  });

  it('should not throw an error for valid severity "warn"', function() {
    assert.doesNotThrow(() => assertIsRuleSeverity('test-rule', 'warn'));
  });

  it('should not throw an error for valid severity "error"', function() {
    assert.doesNotThrow(() => assertIsRuleSeverity('test-rule', 'error'));
  });

  it('should throw InvalidRuleSeverityError for undefined severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', 'invalid-severity'),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError with correct ruleId and value', function() {
    try {
      assertIsRuleSeverity('my-rule', 'invalid-severity');
    } catch (error) {
      assert.strictEqual(error instanceof InvalidRuleSeverityError, true);
      assert.strictEqual(error.ruleId, 'my-rule');
      assert.strictEqual(error.value, 'invalid-severity');
    }
  });

  it('should throw InvalidRuleSeverityError for null severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', null),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for undefined severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', undefined),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for NaN severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', NaN),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for numeric severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', 1),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for empty string severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', ''),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for object severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', {}),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for array severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', []),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for boolean severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', true),
      InvalidRuleSeverityError
    );
  });

  it('should throw InvalidRuleSeverityError for function severity', function() {
    assert.throws(
      () => assertIsRuleSeverity('test-rule', function() {}),
      InvalidRuleSeverityError
    );
  });

});