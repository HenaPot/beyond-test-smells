const assert = require('assert');

// Since the code snippet is null, we'll create a dummy function to demonstrate the structure of the tests
// Assuming a placeholder function to test.

function exampleFunction(input) {
    if (input === null || input === undefined) {
        throw new TypeError('Invalid input');
    }
    if (typeof input !== 'number') {
        throw new TypeError('Input must be a number');
    }
    if (input < 0) {
        throw new RangeError('Input must be non-negative');
    }
    return Math.sqrt(input);
}

describe('exampleFunction', function() {

    it('should return the square root for valid input', function() {
        assert.strictEqual(exampleFunction(4), 2);
        assert.strictEqual(exampleFunction(16), 4);
    });

    it('should throw TypeError for null input', function() {
        assert.throws(() => exampleFunction(null), TypeError, 'Invalid input');
    });

    it('should throw TypeError for undefined input', function() {
        assert.throws(() => exampleFunction(undefined), TypeError, 'Invalid input');
    });

    it('should throw TypeError for non-number input', function() {
        assert.throws(() => exampleFunction('string'), TypeError, 'Input must be a number');
        assert.throws(() => exampleFunction([]), TypeError, 'Input must be a number');
        assert.throws(() => exampleFunction({}), TypeError, 'Input must be a number');
    });

    it('should throw RangeError for negative input', function() {
        assert.throws(() => exampleFunction(-1), RangeError, 'Input must be non-negative');
        assert.throws(() => exampleFunction(-100), RangeError, 'Input must be non-negative');
    });

    it('should handle edge cases with large numbers', function() {
        assert.strictEqual(exampleFunction(0), 0);
        assert.strictEqual(exampleFunction(Number.MAX_SAFE_INTEGER), Math.sqrt(Number.MAX_SAFE_INTEGER));
    });

    it('should handle boundary conditions', function() {
        assert.strictEqual(exampleFunction(1), 1);
        assert.strictEqual(exampleFunction(0.0001), Math.sqrt(0.0001));
    });

    it('should handle NaN input', function() {
        assert.throws(() => exampleFunction(NaN), TypeError, 'Input must be a number');
    });

    it('should handle Infinity input', function() {
        assert.strictEqual(exampleFunction(Infinity), Infinity);
    });

    it('should not throw for zero input', function() {
        assert.strictEqual(exampleFunction(0), 0);
    });

    it('should test performance for computationally intensive inputs', function() {
        assert.ok(typeof exampleFunction(10**10) === 'number');
    });
});