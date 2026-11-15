// Import the function to be tested
const calculateValue = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card');
const assert = require('assert');

describe('calculateValue', function() {
    
    it('should return -45 when totalLangs is less than or equal to 5', function() {
        assert.strictEqual(calculateValue(0), -45);
        assert.strictEqual(calculateValue(1), -45);
        assert.strictEqual(calculateValue(5), -45);
    });

    it('should correctly calculate value when totalLangs is greater than 5', function() {
        assert.strictEqual(calculateValue(6), -29);
        assert.strictEqual(calculateValue(10), 19);
        assert.strictEqual(calculateValue(100), 1555);
    });

    it('should handle edge cases and large numbers', function() {
        assert.strictEqual(calculateValue(Infinity), Infinity);
        assert.strictEqual(calculateValue(1000000), 15999955);
    });

    it('should handle negative numbers', function() {
        assert.strictEqual(calculateValue(-1), -45);
        assert.strictEqual(calculateValue(-Infinity), -45);
    });

    it('should handle non-integer inputs gracefully', function() {
        assert.strictEqual(calculateValue(5.5), -45);
        assert.strictEqual(calculateValue(6.5), -29);
    });

    it('should handle invalid inputs such as NaN, null, and undefined', function() {
        assert.strictEqual(calculateValue(NaN), -45);
        assert.strictEqual(calculateValue(null), -45);
        assert.strictEqual(calculateValue(undefined), -45);
    });

    it('should handle non-numeric types', function() {
        assert.strictEqual(calculateValue("string"), -45);
        assert.strictEqual(calculateValue({}), -45);
        assert.strictEqual(calculateValue([]), -45);
        assert.strictEqual(calculateValue(true), -45);
        assert.strictEqual(calculateValue(false), -45);
    });

});