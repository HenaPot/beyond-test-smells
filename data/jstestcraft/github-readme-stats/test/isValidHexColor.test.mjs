const assert = require('assert');
const isValidHexColor = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('isValidHexColor', () => {
    
    it('should return true for valid 3-digit hex colors', () => {
        assert.strictEqual(isValidHexColor('abc'), true);
        assert.strictEqual(isValidHexColor('123'), true);
        assert.strictEqual(isValidHexColor('ABC'), true);
    });

    it('should return true for valid 6-digit hex colors', () => {
        assert.strictEqual(isValidHexColor('abcdef'), true);
        assert.strictEqual(isValidHexColor('123456'), true);
        assert.strictEqual(isValidHexColor('A1B2C3'), true);
    });

    it('should return true for valid 4-digit hex colors', () => {
        assert.strictEqual(isValidHexColor('abcd'), true);
        assert.strictEqual(isValidHexColor('1234'), true);
        assert.strictEqual(isValidHexColor('ABCD'), true);
    });

    it('should return true for valid 8-digit hex colors', () => {
        assert.strictEqual(isValidHexColor('abcdef12'), true);
        assert.strictEqual(isValidHexColor('12345678'), true);
        assert.strictEqual(isValidHexColor('A1B2C3D4'), true);
    });

    it('should return false for invalid hex colors', () => {
        assert.strictEqual(isValidHexColor(''), false);
        assert.strictEqual(isValidHexColor('xyz'), false);
        assert.strictEqual(isValidHexColor('12345'), false);
        assert.strictEqual(isValidHexColor('1234567'), false);
        assert.strictEqual(isValidHexColor('#abc'), false);
        assert.strictEqual(isValidHexColor('123456789'), false);
    });

    it('should handle edge cases with invalid input types', () => {
        assert.strictEqual(isValidHexColor(null), false);
        assert.strictEqual(isValidHexColor(undefined), false);
        assert.strictEqual(isValidHexColor(NaN), false);
        assert.strictEqual(isValidHexColor(0), false);
        assert.strictEqual(isValidHexColor({}), false);
        assert.strictEqual(isValidHexColor([]), false);
        assert.strictEqual(isValidHexColor(true), false);
        assert.strictEqual(isValidHexColor(false), false);
    });

    it('should handle edge cases with boundary input values', () => {
        assert.strictEqual(isValidHexColor('FFF'), true);
        assert.strictEqual(isValidHexColor('123'), true);
        assert.strictEqual(isValidHexColor('ABCDEF'), true);
        assert.strictEqual(isValidHexColor('01234567'), true);
    });
});