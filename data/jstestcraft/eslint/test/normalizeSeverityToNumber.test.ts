// Import the function to be tested
const assert = require('assert');
const normalizeSeverityToNumber = require('/UT/dataset/eslint/lib/shared/severity.js');

describe('normalizeSeverityToNumber', function() {

    it('should return 2 for valid "error" severities', function() {
        // Test different valid inputs for severity level 2
        assert.strictEqual(normalizeSeverityToNumber(2), 2);
        assert.strictEqual(normalizeSeverityToNumber("2"), 2);
        assert.strictEqual(normalizeSeverityToNumber("error"), 2);
    });

    it('should return 1 for valid "warn" severities', function() {
        // Test different valid inputs for severity level 1
        assert.strictEqual(normalizeSeverityToNumber(1), 1);
        assert.strictEqual(normalizeSeverityToNumber("1"), 1);
        assert.strictEqual(normalizeSeverityToNumber("warn"), 1);
    });

    it('should return 0 for valid "off" severities', function() {
        // Test different valid inputs for severity level 0
        assert.strictEqual(normalizeSeverityToNumber(0), 0);
        assert.strictEqual(normalizeSeverityToNumber("0"), 0);
        assert.strictEqual(normalizeSeverityToNumber("off"), 0);
    });

    it('should throw an error for invalid severity values', function() {
        // Test some invalid inputs
        assert.throws(() => normalizeSeverityToNumber(null), /Invalid severity value: null/);
        assert.throws(() => normalizeSeverityToNumber(undefined), /Invalid severity value: undefined/);
        assert.throws(() => normalizeSeverityToNumber(NaN), /Invalid severity value: NaN/);
        assert.throws(() => normalizeSeverityToNumber(""), /Invalid severity value: /);
        assert.throws(() => normalizeSeverityToNumber("3"), /Invalid severity value: 3/);
        assert.throws(() => normalizeSeverityToNumber(-1), /Invalid severity value: -1/);
        assert.throws(() => normalizeSeverityToNumber(3), /Invalid severity value: 3/);
        assert.throws(() => normalizeSeverityToNumber("invalid"), /Invalid severity value: invalid/);
    });

    it('should handle edge cases and boundary conditions', function() {
        // Test edge cases for integer values
        assert.throws(() => normalizeSeverityToNumber(Infinity), /Invalid severity value: Infinity/);
        assert.throws(() => normalizeSeverityToNumber(-Infinity), /Invalid severity value: -Infinity/);
        assert.throws(() => normalizeSeverityToNumber(Number.MAX_SAFE_INTEGER), /Invalid severity value: 9007199254740991/);
        assert.throws(() => normalizeSeverityToNumber(Number.MIN_SAFE_INTEGER), /Invalid severity value: -9007199254740991/);
    });
});