const assert = require('assert');
const { parseEnv } = require('/UT/dataset/mindjs/packages/testing/src/utils/index.js');

describe('parseEnv', function() {
    
    it('should return undefined when input is undefined', function() {
        const result = parseEnv(undefined);
        assert.strictEqual(result, undefined);
    });

    it('should return null when input is null', function() {
        const result = parseEnv(null);
        assert.strictEqual(result, null);
    });

    it('should return the original string for non-JSON strings', function() {
        const nonJsonString = 'non-json-string';
        const result = parseEnv(nonJsonString);
        assert.strictEqual(result, nonJsonString);
    });

    it('should parse and return boolean true', function() {
        const result = parseEnv('true');
        assert.strictEqual(result, true);
    });

    it('should parse and return boolean false', function() {
        const result = parseEnv('false');
        assert.strictEqual(result, false);
    });

    it('should parse and return number', function() {
        const result = parseEnv('123');
        assert.strictEqual(result, 123);
    });

    it('should parse and return an object', function() {
        const jsonString = '{"key": "value"}';
        const result = parseEnv(jsonString);
        assert.deepStrictEqual(result, { key: "value" });
    });

    it('should return the original string for malformed JSON', function() {
        const malformedJson = '{"key": "value"';
        const result = parseEnv(malformedJson);
        assert.strictEqual(result, malformedJson);
    });

    it('should parse and return an array', function() {
        const jsonArray = '[1, 2, 3]';
        const result = parseEnv(jsonArray);
        assert.deepStrictEqual(result, [1, 2, 3]);
    });

    it('should handle empty string input', function() {
        const result = parseEnv('');
        assert.strictEqual(result, '');
    });

    it('should return string representation for NaN', function() {
        const result = parseEnv('NaN');
        assert.strictEqual(result, 'NaN');
    });

    it('should return Infinity for "Infinity"', function() {
        const result = parseEnv('Infinity');
        assert.strictEqual(result, Infinity);
    });

    it('should return -Infinity for "-Infinity"', function() {
        const result = parseEnv('-Infinity');
        assert.strictEqual(result, -Infinity);
    });
});