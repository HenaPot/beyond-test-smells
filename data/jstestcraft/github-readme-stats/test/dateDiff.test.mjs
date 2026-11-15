const assert = require('assert');
const path = require('path');

// Import the function from the specified file path
const dateDiffInMinutes = require('/UT/dataset/github-readme-stats/src/common/utils.js');

// Mocha test suite for dateDiffInMinutes function
describe('dateDiffInMinutes', function() {

    it('should return the correct difference in minutes between two dates', function() {
        const d1 = '2023-10-10T10:00:00Z';
        const d2 = '2023-10-10T09:30:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.strictEqual(result, 30);
    });

    it('should handle the same date input resulting in zero difference', function() {
        const d1 = '2023-10-10T10:00:00Z';
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.strictEqual(result, 0);
    });

    it('should return negative difference when second date is later than the first date', function() {
        const d1 = '2023-10-10T09:00:00Z';
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.strictEqual(result, -60);
    });

    it('should handle invalid date inputs and return NaN', function() {
        const d1 = 'invalid-date';
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.ok(isNaN(result));
    });

    it('should handle null inputs and return NaN', function() {
        const d1 = null;
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.ok(isNaN(result));
    });

    it('should handle undefined inputs and return NaN', function() {
        const d1 = undefined;
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.ok(isNaN(result));
    });

    it('should handle empty string inputs and return NaN', function() {
        const d1 = '';
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.ok(isNaN(result));
    });

    it('should handle large date differences', function() {
        const d1 = '2024-10-10T10:00:00Z';
        const d2 = '2023-10-10T10:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        const expectedDifference = (365 * 24 * 60); // Approx. 1 year difference in minutes
        assert.strictEqual(result, expectedDifference);
    });

    it('should handle leap year differences accurately', function() {
        const d1 = '2024-03-01T00:00:00Z';
        const d2 = '2024-02-28T00:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.strictEqual(result, 24 * 60); // 1 day in minutes
    });

    it('should handle the maximum possible date inputs', function() {
        const d1 = '9999-12-31T23:59:59Z';
        const d2 = '0000-01-01T00:00:00Z';
        const result = dateDiffInMinutes(d1, d2);
        assert.ok(Number.isFinite(result));
    });

});