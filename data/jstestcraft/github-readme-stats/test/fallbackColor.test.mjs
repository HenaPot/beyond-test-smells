const assert = require('assert');
const path = require('path');
const isValidGradient = require('/UT/dataset/github-readme-stats/src/common/utils.js').isValidGradient;
const isValidHexColor = require('/UT/dataset/github-readme-stats/src/common/utils.js').isValidHexColor;

describe('Color Function', function () {
    const colorFunction = require('/UT/dataset/github-readme-stats/src/common/utils.js').colorFunction;

    it('should return a gradient when a valid gradient is provided', function () {
        const result = colorFunction('ff0000,00ff00,0000ff');
        assert.deepStrictEqual(result, ['ff0000', '00ff00', '0000ff']);
    });

    it('should return a valid hex color when a single valid color is provided', function () {
        const result = colorFunction('ff0000');
        assert.strictEqual(result, '#ff0000');
    });

    it('should return fallback color when color is invalid and no gradient is present', function () {
        const result = colorFunction('zzzzzz', '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should return fallback color when color is undefined', function () {
        const result = colorFunction(undefined, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should return fallback color when color is null', function () {
        const result = colorFunction(null, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should return fallback color when color is an empty string', function () {
        const result = colorFunction('', '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle invalid gradient correctly and return fallback', function () {
        const result = colorFunction('ff0000,zzzzzz,0000ff', '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle NaN as color and return fallback', function () {
        const result = colorFunction(NaN, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle numeric color and return fallback', function () {
        const result = colorFunction(123456, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle edge case of Infinity as color and return fallback', function () {
        const result = colorFunction(Infinity, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle edge case of -Infinity as color and return fallback', function () {
        const result = colorFunction(-Infinity, '#123456');
        assert.strictEqual(result, '#123456');
    });
    
    it('should throw an error if fallbackColor is invalid', function() {
        assert.throws(() => {
            colorFunction('ff0000', 'zzzzzz');
        }, Error);
    });

    it('should handle an array input by returning fallback', function () {
        const result = colorFunction(['ff0000', '00ff00'], '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle an object input by returning fallback', function () {
        const result = colorFunction({ color: 'ff0000' }, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle boolean true input by returning fallback', function () {
        const result = colorFunction(true, '#123456');
        assert.strictEqual(result, '#123456');
    });

    it('should handle boolean false input by returning fallback', function () {
        const result = colorFunction(false, '#123456');
        assert.strictEqual(result, '#123456');
    });
});