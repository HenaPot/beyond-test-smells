const assert = require('assert');
const path = require('path');

// Assuming the function is exported from the file
const { isErrorMessage } = require('/UT/dataset/eslint/lib/eslint/eslint-helpers.js');

describe('isErrorMessage', function() {
  
  it('should return true for message with severity 2', function() {
    const message = { severity: 2 };
    const result = isErrorMessage(message);
    assert.strictEqual(result, true);
  });

  it('should return false for message with severity other than 2', function() {
    const message = { severity: 1 };
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should return false for message with severity 0', function() {
    const message = { severity: 0 };
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should handle null severity gracefully', function() {
    const message = { severity: null };
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should handle undefined severity gracefully', function() {
    const message = { severity: undefined };
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should handle negative severity values', function() {
    const message = { severity: -1 };
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should handle very large severity values', function() {
    const message = { severity: Infinity };
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should handle message object with no severity property', function() {
    const message = {};
    const result = isErrorMessage(message);
    assert.strictEqual(result, false);
  });

  it('should handle non-object input gracefully', function() {
    const input = 'not an object';
    assert.throws(() => isErrorMessage(input), TypeError);
  });

  it('should handle null input gracefully', function() {
    assert.throws(() => isErrorMessage(null), TypeError);
  });

  it('should handle undefined input gracefully', function() {
    assert.throws(() => isErrorMessage(undefined), TypeError);
  });

});