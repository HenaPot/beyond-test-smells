const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { normalizeSeverityToString } = require(path.resolve('/UT/dataset/eslint/lib/shared/severity.js'));

describe('normalizeSeverityToString', function() {
    it('should return "error" for severity 2, "2", or "error"', function() {
        assert.strictEqual(normalizeSeverityToString(2), 'error');
        assert.strictEqual(normalizeSeverityToString("2"), 'error');
        assert.strictEqual(normalizeSeverityToString("error"), 'error');
    });

    it('should return "warn" for severity 1, "1", or "warn"', function() {
        assert.strictEqual(normalizeSeverityToString(1), 'warn');
        assert.strictEqual(normalizeSeverityToString("1"), 'warn');
        assert.strictEqual(normalizeSeverityToString("warn"), 'warn');
    });

    it('should return "off" for severity 0, "0", or "off"', function() {
        assert.strictEqual(normalizeSeverityToString(0), 'off');
        assert.strictEqual(normalizeSeverityToString("0"), 'off');
        assert.strictEqual(normalizeSeverityToString("off"), 'off');
    });

    it('should throw an error for invalid severity values', function() {
        assert.throws(() => normalizeSeverityToString(3), /Invalid severity value: 3/);
        assert.throws(() => normalizeSeverityToString("3"), /Invalid severity value: 3/);
        assert.throws(() => normalizeSeverityToString("unknown"), /Invalid severity value: unknown/);
        assert.throws(() => normalizeSeverityToString(null), /Invalid severity value: null/);
        assert.throws(() => normalizeSeverityToString(undefined), /Invalid severity value: undefined/);
        assert.throws(() => normalizeSeverityToString(NaN), /Invalid severity value: NaN/);
        assert.throws(() => normalizeSeverityToString([]), /Invalid severity value: /);
        assert.throws(() => normalizeSeverityToString({}), /Invalid severity value: /);
        assert.throws(() => normalizeSeverityToString(Infinity), /Invalid severity value: Infinity/);
        assert.throws(() => normalizeSeverityToString(-Infinity), /Invalid severity value: -Infinity/);
    });

    it('should handle edge case inputs', function() {
        assert.throws(() => normalizeSeverityToString(''), /Invalid severity value: /);
        assert.throws(() => normalizeSeverityToString(' '), /Invalid severity value: /);
        assert.throws(() => normalizeSeverityToString('zero'), /Invalid severity value: zero/);
    });

    it('should handle non-string, non-numeric types gracefully', function() {
        assert.throws(() => normalizeSeverityToString(true), /Invalid severity value: true/);
        assert.throws(() => normalizeSeverityToString(false), /Invalid severity value: false/);
        assert.throws(() => normalizeSeverityToString(() => {}), /Invalid severity value: /);
    });
});