// Import dependencies
const assert = require('assert');
const { isPrimitive } = require('/UT/dataset/bluebird/src/util.js');

// Describe the test suite
describe('isPrimitive', function() {

    // Test for null value
    it('should return true for null', function() {
        assert.strictEqual(isPrimitive(null), true);
    });

    // Test for undefined value
    it('should return true for undefined', function() {
        assert.strictEqual(isPrimitive(undefined), true);
    });

    // Test for boolean true
    it('should return true for boolean true', function() {
        assert.strictEqual(isPrimitive(true), true);
    });

    // Test for boolean false
    it('should return true for boolean false', function() {
        assert.strictEqual(isPrimitive(false), true);
    });

    // Test for string type
    it('should return true for string values', function() {
        assert.strictEqual(isPrimitive(''), true);
        assert.strictEqual(isPrimitive('string'), true);
    });

    // Test for number type
    it('should return true for number values', function() {
        assert.strictEqual(isPrimitive(0), true);
        assert.strictEqual(isPrimitive(123), true);
        assert.strictEqual(isPrimitive(-123), true);
        assert.strictEqual(isPrimitive(NaN), true);
        assert.strictEqual(isPrimitive(Infinity), true);
        assert.strictEqual(isPrimitive(-Infinity), true);
    });

    // Test for non-primitive: object
    it('should return false for objects', function() {
        assert.strictEqual(isPrimitive({}), false);
        assert.strictEqual(isPrimitive({ key: 'value' }), false);
    });

    // Test for non-primitive: arrays
    it('should return false for arrays', function() {
        assert.strictEqual(isPrimitive([]), false);
        assert.strictEqual(isPrimitive([1, 2, 3]), false);
    });

    // Test for non-primitive: functions
    it('should return false for functions', function() {
        assert.strictEqual(isPrimitive(function() {}), false);
        assert.strictEqual(isPrimitive(() => {}), false);
    });

    // Test for non-primitive: symbols
    it('should return false for symbols', function() {
        assert.strictEqual(isPrimitive(Symbol()), false);
    });

    // Test for non-primitive: BigInt
    it('should return false for BigInt', function() {
        assert.strictEqual(isPrimitive(BigInt(123)), false);
    });
    
    // Test for buffer overflow scenario with large inputs, expecting false since large inputs are not primitives
    it('should return false for overly large objects or arrays', function() {
        const largeArray = new Array(10 ** 6).fill('x'); // large array
        const largeObject = {};
        for (let i = 0; i < 10 ** 6; i++) {
            largeObject[`key${i}`] = i;
        }
        assert.strictEqual(isPrimitive(largeArray), false);
        assert.strictEqual(isPrimitive(largeObject), false);
    });

});