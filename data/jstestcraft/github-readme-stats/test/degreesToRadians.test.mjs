// Import the necessary modules
const assert = require('assert');

// Function to convert degrees to radians
const convertDegreesToRadians = (angleInDegrees) => angleInDegrees * (Math.PI / 180.0);

describe('convertDegreesToRadians', function() {
    // Test for correct conversion
    it('should correctly convert degrees to radians', function() {
        assert.strictEqual(convertDegreesToRadians(0), 0);
        assert.strictEqual(convertDegreesToRadians(180), Math.PI);
        assert.strictEqual(convertDegreesToRadians(360), 2 * Math.PI);
    });

    // Test for edge cases
    it('should handle negative angles correctly', function() {
        assert.strictEqual(convertDegreesToRadians(-180), -Math.PI);
    });

    // Test for large values
    it('should handle very large angles', function() {
        assert.strictEqual(convertDegreesToRadians(720), 4 * Math.PI);
        assert.strictEqual(convertDegreesToRadians(-720), -4 * Math.PI);
    });

    // Test for fractional angles
    it('should handle fractional angles', function() {
        assert.strictEqual(convertDegreesToRadians(45.5), 45.5 * (Math.PI / 180.0));
    });

    // Test for edge cases with special numeric values
    it('should return NaN for non-numeric inputs', function() {
        assert.ok(isNaN(convertDegreesToRadians(NaN)));
        assert.ok(isNaN(convertDegreesToRadians(undefined)));
        assert.ok(isNaN(convertDegreesToRadians(null)));
    });

    // Test for zero and precision
    it('should handle zero and compare precision', function() {
        assert.strictEqual(convertDegreesToRadians(0), 0);
        assert.strictEqual(convertDegreesToRadians(-0), -0);
    });

    // Test for non-standard inputs
    it('should return NaN for non-numeric strings', function() {
        assert.ok(isNaN(convertDegreesToRadians('string')));
    });

    // Test for Infinity
    it('should handle Infinity values', function() {
        assert.strictEqual(convertDegreesToRadians(Infinity), Infinity);
        assert.strictEqual(convertDegreesToRadians(-Infinity), -Infinity);
    });

    // Security vulnerability: Denial of Service with large inputs
    it('should handle extremely large numbers without crashing', function() {
        assert.doesNotThrow(() => {
            convertDegreesToRadians(1e308);
        }, RangeError);
    });

    // Test for path traversal (though not directly applicable, it's a security measure)
    it('should ignore path-like strings', function() {
        assert.ok(isNaN(convertDegreesToRadians('../../../etc/passwd')));
    });

    // Test for empty string
    it('should return NaN for empty string input', function() {
        assert.ok(isNaN(convertDegreesToRadians('')));
    });

    // Test for object input
    it('should return NaN when input is an object', function() {
        assert.ok(isNaN(convertDegreesToRadians({})));
    });

    // Test for array input
    it('should return NaN when input is an array', function() {
        assert.ok(isNaN(convertDegreesToRadians([])));
    });

    // Test for function input
    it('should return NaN when input is a function', function() {
        assert.ok(isNaN(convertDegreesToRadians(() => {})));
    });
});