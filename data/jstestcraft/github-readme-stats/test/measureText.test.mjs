// Test File: /UT/dataset/github-readme-stats/test/utils.test.js

const assert = require('assert');
const path = require('path');

// Ensure the path is absolute
const utilsPath = path.resolve(__dirname, '../src/common/utils.js');
const calculateStringWidth = require(utilsPath);

describe('calculateStringWidth', function() {
    it('should correctly calculate width for simple strings', function() {
        assert.strictEqual(calculateStringWidth("abc", 10), 15.8478125);
        assert.strictEqual(calculateStringWidth("xyz", 10), 21.9248125);
    });

    it('should handle empty string', function() {
        assert.strictEqual(calculateStringWidth("", 10), 0);
    });

    it('should handle default fontSize', function() {
        assert.strictEqual(calculateStringWidth("abc"), 15.8478125);
    });

    it('should handle special characters', function() {
        assert.strictEqual(calculateStringWidth("éàç", 10), 15.8378125);
    });

    it('should handle strings with undefined or unexpected input types', function() {
        assert.strictEqual(calculateStringWidth(undefined, 10), 0);
        assert.strictEqual(calculateStringWidth(null, 10), 0);
        assert.strictEqual(calculateStringWidth(12345, 10), 27.639375);
    });

    it('should handle negative or zero fontSize', function() {
        assert.strictEqual(calculateStringWidth("abc", 0), 0);
        assert.strictEqual(calculateStringWidth("abc", -10), -15.8478125);
    });

    it('should correctly calculate width for strings with unsupported characters', function() {
        let longStr = String.fromCharCode(1000); // charCode > widths.length, default to avg
        assert.strictEqual(calculateStringWidth(longStr, 10), avg * 10);
    });

    it('should handle large fontSize', function() {
        assert.strictEqual(calculateStringWidth("abc", 1e7), 15847812.5);
    });

    it('should handle floating point imprecision', function() {
        const str = "The quick brown fox jumps over the lazy dog.";
        const expectedWidth = str
          .split("")
          .map(c => c.charCodeAt(0) < widths.length ? widths[c.charCodeAt(0)] : avg)
          .reduce((acc, cur) => acc + cur) * 10;
        
        assert(Math.abs(calculateStringWidth(str, 10) - expectedWidth) < 1e-10);
    });
});