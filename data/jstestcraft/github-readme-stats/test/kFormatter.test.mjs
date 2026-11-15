const assert = require('assert');
const formatNumber = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('formatNumber', function() {
    it('should format numbers greater than 999 with "k" suffix', function() {
        assert.strictEqual(formatNumber(1000), "1k");
        assert.strictEqual(formatNumber(1500), "1.5k");
        assert.strictEqual(formatNumber(9999), "10k");
        assert.strictEqual(formatNumber(-1500), "-1.5k");
    });

    it('should not format numbers less than or equal to 999', function() {
        assert.strictEqual(formatNumber(999), 999);
        assert.strictEqual(formatNumber(100), 100);
        assert.strictEqual(formatNumber(-999), -999);
    });

    it('should handle zero correctly', function() {
        assert.strictEqual(formatNumber(0), 0);
    });

    it('should handle very large numbers', function() {
        assert.strictEqual(formatNumber(1000000), "1000k");
    });

    it('should handle very small numbers within valid range', function() {
        assert.strictEqual(formatNumber(0.5), 0.5);
        assert.strictEqual(formatNumber(-0.5), -0.5);
    });

    it('should return NaN when input is NaN', function() {
        assert.ok(Number.isNaN(formatNumber(NaN)));
    });

    it('should throw TypeError when input is not a number', function() {
        assert.throws(() => formatNumber("a string"), TypeError);
        assert.throws(() => formatNumber(undefined), TypeError);
        assert.throws(() => formatNumber(null), TypeError);
    });

    it('should correctly handle numbers causing precision issues', function() {
        assert.strictEqual(formatNumber(1000.4999), "1k");
        assert.strictEqual(formatNumber(1000.5), "1k");
    });

    it('should correctly format negative numbers', function() {
        assert.strictEqual(formatNumber(-1000), "-1k");
        assert.strictEqual(formatNumber(-10000), "-10k");
    });
});