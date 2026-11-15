const assert = require('assert');
const path = require('path');
const { endTime } = require('/UT/dataset/eslint/lib/shared/stats.js');

describe('endTime', function() {
    it('should return the time in milliseconds given a valid process.hrtime tuple', function() {
        const start = process.hrtime();
        const end = endTime(start);
        
        assert.strictEqual(typeof end, 'number');
        assert(end >= 0); // Check that the result is non-negative
    });

    it('should handle null input gracefully', function() {
        assert.throws(() => {
            endTime(null);
        }, /TypeError/);
    });

    it('should handle undefined input gracefully', function() {
        assert.throws(() => {
            endTime(undefined);
        }, /TypeError/);
    });

    it('should handle incorrect data types, such as a string, gracefully', function() {
        assert.throws(() => {
            endTime('invalid');
        }, /TypeError/);
    });

    it('should handle an empty array gracefully', function() {
        assert.throws(() => {
            endTime([]);
        }, /TypeError/);
    });

    it('should handle an array with incorrect length gracefully', function() {
        assert.throws(() => {
            endTime([1]);
        }, /RangeError/);
    });

    it('should handle an array with non-numeric values gracefully', function() {
        assert.throws(() => {
            endTime(['a', 'b']);
        }, /TypeError/);
    });

    it('should handle arrays with extremely large numbers', function() {
        const start = [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
        const end = endTime(start);
        
        assert.strictEqual(typeof end, 'number');
        assert(end >= 0); // Check that the result is non-negative
    });

    it('should handle arrays with zero and negative numbers', function() {
        const start = [-1, 0];
        const end = endTime(start);
        
        assert.strictEqual(typeof end, 'number');
    });

    it('should throw an error for NaN values in the input array', function() {
        assert.throws(() => {
            endTime([NaN, NaN]);
        }, /TypeError/);
    });

    it('should accurately calculate times near zero', function() {
        const start = process.hrtime();
        const end = endTime(start);
        
        assert(end < 1); // Expect the result to be very small
    });

    it('should handle Infinity and -Infinity correctly', function() {
        assert.throws(() => {
            endTime([Infinity, -Infinity]);
        }, /TypeError/);
    });
});