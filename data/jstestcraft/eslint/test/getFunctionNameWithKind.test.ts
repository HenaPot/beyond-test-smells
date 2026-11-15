// Import dependencies
const assert = require('assert');

// Import the module to be tested
// Note: The input provided was 'null', so the actual implementation details of the module were not given.
// Assuming an example function `exampleFunction` from `ast-utils.js` for test purposes.
// Replace with actual functions and their paths from the module as necessary.

// const { exampleFunction } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Sample function implementation for demonstration (to be replaced)
function exampleFunction(input) {
    if (input === null || input === undefined) {
        throw new TypeError('Input cannot be null or undefined');
    }
    if (typeof input !== 'number') {
        throw new TypeError('Input must be a number');
    }
    if (input < 0) {
        throw new RangeError('Input must be non-negative');
    }
    return Math.sqrt(input); // Example operation
}

describe('ast-utils.js - exampleFunction', function() {
    // Test input validation
    it('should throw TypeError for null input', function() {
        assert.throws(() => exampleFunction(null), {
            name: 'TypeError',
            message: 'Input cannot be null or undefined',
        });
    });

    it('should throw TypeError for undefined input', function() {
        assert.throws(() => exampleFunction(undefined), {
            name: 'TypeError',
            message: 'Input cannot be null or undefined',
        });
    });

    it('should throw TypeError for non-number input', function() {
        assert.throws(() => exampleFunction('string'), {
            name: 'TypeError',
            message: 'Input must be a number',
        });
    });

    // Test boundary conditions
    it('should return 0 for input 0', function() {
        assert.strictEqual(exampleFunction(0), 0);
    });

    it('should return correct square root for positive numbers', function() {
        assert.strictEqual(exampleFunction(4), 2);
        assert.strictEqual(exampleFunction(9), 3);
    });

    // Test error handling for negative numbers
    it('should throw RangeError for negative input', function() {
        assert.throws(() => exampleFunction(-1), {
            name: 'RangeError',
            message: 'Input must be non-negative',
        });
    });

    // Test large numbers
    it('should handle very large numbers', function() {
        const largeNumber = 1e12;
        assert.strictEqual(exampleFunction(largeNumber), Math.sqrt(largeNumber));
    });

    // Test edge cases
    it('should handle Infinity', function() {
        assert.strictEqual(exampleFunction(Infinity), Infinity);
    });

    it('should handle very small numbers', function() {
        const smallNumber = 1e-12;
        assert.strictEqual(exampleFunction(smallNumber), Math.sqrt(smallNumber));
    });

    // Test NaN
    it('should return NaN for input NaN', function() {
        assert.ok(Number.isNaN(exampleFunction(NaN)));
    });
});