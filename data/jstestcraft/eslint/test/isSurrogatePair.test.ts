const assert = require('assert');
const path = require('path');

// Import the isSurrogatePair function using absolute path
const isSurrogatePair = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/unicode/is-surrogate-pair.js'));

describe('isSurrogatePair', function() {

    // Test valid surrogate pair
    it('should return true for valid surrogate pair (lead: 0xd800, tail: 0xdc00)', function() {
        assert.strictEqual(isSurrogatePair(0xd800, 0xdc00), true);
    });

    // Test boundary conditions
    it('should return false for lead just below valid range (lead: 0xd7ff, tail: 0xdc00)', function() {
        assert.strictEqual(isSurrogatePair(0xd7ff, 0xdc00), false);
    });

    it('should return false for lead just above valid range (lead: 0xdc00, tail: 0xdc00)', function() {
        assert.strictEqual(isSurrogatePair(0xdc00, 0xdc00), false);
    });

    it('should return false for tail just below valid range (lead: 0xd800, tail: 0xdbff)', function() {
        assert.strictEqual(isSurrogatePair(0xd800, 0xdbff), false);
    });

    it('should return false for tail just above valid range (lead: 0xd800, tail: 0xe000)', function() {
        assert.strictEqual(isSurrogatePair(0xd800, 0xe000), false);
    });

    // Test edge cases with invalid input
    it('should return false for both lead and tail outside the surrogate range', function() {
        assert.strictEqual(isSurrogatePair(0x0000, 0x0000), false);
    });

    it('should return false for non-number inputs (lead: "d800", tail: "dc00")', function() {
        assert.strictEqual(isSurrogatePair("d800", "dc00"), false);
    });

    it('should return false for null inputs (lead: null, tail: null)', function() {
        assert.strictEqual(isSurrogatePair(null, null), false);
    });

    it('should return false for undefined inputs (lead: undefined, tail: undefined)', function() {
        assert.strictEqual(isSurrogatePair(undefined, undefined), false);
    });

    it('should return false for NaN inputs (lead: NaN, tail: NaN)', function() {
        assert.strictEqual(isSurrogatePair(NaN, NaN), false);
    });

    // Test large input values
    it('should return false for extremely large lead and tail values', function() {
        assert.strictEqual(isSurrogatePair(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER), false);
    });

    // Test with negative numbers
    it('should return false for negative lead and tail values', function() {
        assert.strictEqual(isSurrogatePair(-0xd800, -0xdc00), false);
    });

    // Test with zero and boundary integer values
    it('should return false for zero values (lead: 0, tail: 0)', function() {
        assert.strictEqual(isSurrogatePair(0, 0), false);
    });

    it('should return false for maximum negative boundary (lead: -Infinity, tail: -Infinity)', function() {
        assert.strictEqual(isSurrogatePair(-Infinity, -Infinity), false);
    });

    it('should return false for maximum positive boundary (lead: Infinity, tail: Infinity)', function() {
        assert.strictEqual(isSurrogatePair(Infinity, Infinity), false);
    });
});