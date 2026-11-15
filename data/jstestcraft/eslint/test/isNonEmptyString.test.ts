const assert = require('assert');
const { isNonEmptyString } = require('/UT/dataset/eslint/lib/eslint/eslint-helpers.js');

describe('isNonEmptyString', function() {

    it('should return true for a non-empty string', function() {
        assert.strictEqual(isNonEmptyString('Hello'), true);
    });

    it('should return false for an empty string', function() {
        assert.strictEqual(isNonEmptyString(''), false);
    });

    it('should return false for a string with only whitespace', function() {
        assert.strictEqual(isNonEmptyString('   '), false);
    });

    it('should return false for null', function() {
        assert.strictEqual(isNonEmptyString(null), false);
    });

    it('should return false for undefined', function() {
        assert.strictEqual(isNonEmptyString(undefined), false);
    });

    it('should return false for a number', function() {
        assert.strictEqual(isNonEmptyString(123), false);
    });

    it('should return false for an object', function() {
        assert.strictEqual(isNonEmptyString({}), false);
    });

    it('should return false for an array', function() {
        assert.strictEqual(isNonEmptyString([]), false);
    });

    it('should return false for a boolean', function() {
        assert.strictEqual(isNonEmptyString(true), false);
        assert.strictEqual(isNonEmptyString(false), false);
    });

    it('should handle large strings', function() {
        const largeString = 'a'.repeat(10000);
        assert.strictEqual(isNonEmptyString(largeString), true);
    });

    it('should return false for NaN', function() {
        assert.strictEqual(isNonEmptyString(NaN), false);
    });

    it('should return false for Infinity', function() {
        assert.strictEqual(isNonEmptyString(Infinity), false);
    });

    it('should return false for -Infinity', function() {
        assert.strictEqual(isNonEmptyString(-Infinity), false);
    });

    it('should return true for strings with leading or trailing whitespace', function() {
        assert.strictEqual(isNonEmptyString(' Hello '), true);
    });
    
    // Test for potential error scenarios
    it('should not throw error for incorrect data types', function() {
        assert.doesNotThrow(() => isNonEmptyString(Symbol('sym')));
        assert.doesNotThrow(() => isNonEmptyString(function() {}));
    });
});