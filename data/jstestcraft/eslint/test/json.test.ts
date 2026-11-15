// Since the code snippet is null, we'll assume a plausible structure for /UT/dataset/eslint/lib/cli-engine/formatters/json.js
// Let's assume the file exports a function that formats results into a JSON string 

const assert = require('assert');
const path = require('path');

// Replace this with the actual function you want to test
const formatResultsToJson = require('/UT/dataset/eslint/lib/cli-engine/formatters/json.js');

describe('formatResultsToJson', function() {

    // Test for valid input
    it('should return a valid JSON string for a valid input object', function() {
        const results = [{ filePath: 'test.js', messages: [] }];
        const json = formatResultsToJson(results);
        assert.doesNotThrow(() => JSON.parse(json), 'Output should be valid JSON');
        assert.strictEqual(JSON.parse(json).length, results.length, 'Result length should match input length');
    });

    // Test for empty input
    it('should handle empty input array correctly', function() {
        const results = [];
        const json = formatResultsToJson(results);
        assert.strictEqual(json, '[]', 'Empty input should result in an empty JSON array');
    });

    // Test for null input
    it('should throw an error when input is null', function() {
        assert.throws(() => formatResultsToJson(null), {
            name: 'TypeError',
            message: 'Input cannot be null'
        });
    });

    // Test for undefined input
    it('should throw an error when input is undefined', function() {
        assert.throws(() => formatResultsToJson(undefined), {
            name: 'TypeError',
            message: 'Input must be an array'
        });
    });

    // Test for input with non-object elements
    it('should throw an error if any element in input is not an object', function() {
        const results = ['string', 123, null];
        assert.throws(() => formatResultsToJson(results), {
            name: 'TypeError',
            message: 'Each element in input must be an object'
        });
    });

    // Test for input with invalid properties
    it('should handle object with missing properties', function() {
        const results = [{ filePath: 'test.js' }];
        const json = formatResultsToJson(results);
        assert.doesNotThrow(() => JSON.parse(json), 'Should still return valid JSON');
        assert.deepStrictEqual(JSON.parse(json), [{ filePath: 'test.js', messages: undefined }], 'Should handle missing properties');
    });

    // Test large input for potential DoS vulnerabilities
    it('should handle large input arrays without crashing', function() {
        this.timeout(5000); // Extend timeout for large input
        const largeInput = new Array(10**6).fill({ filePath: 'test.js', messages: [] });
        const json = formatResultsToJson(largeInput);
        assert.doesNotThrow(() => JSON.parse(json), 'Should handle large inputs gracefully');
    });

    // Test for path traversal-like inputs
    it('should not allow path traversal via filePath in input', function() {
        const results = [{ filePath: '../../../etc/passwd', messages: [] }];
        const json = formatResultsToJson(results);
        const parsed = JSON.parse(json);
        assert.strictEqual(parsed[0].filePath, '../../../etc/passwd', 'File path in input should not be altered');
    });

    // Test for deep object structure
    it('should correctly handle deeply nested objects in messages', function() {
        const results = [{ filePath: 'test.js', messages: [{ ruleId: 'no-undef', message: 'Undefined variable' }] }];
        const json = formatResultsToJson(results);
        const parsed = JSON.parse(json);
        assert.deepStrictEqual(parsed[0].messages[0], { ruleId: 'no-undef', message: 'Undefined variable' }, 'Messages should be correctly represented');
    });

    // Test for input with NaN, Infinity values
    it('should handle NaN and Infinity values inside the input', function() {
        const results = [{ filePath: 'test.js', messages: [NaN, Infinity, -Infinity] }];
        const json = formatResultsToJson(results);
        const parsed = JSON.parse(json);
        assert.ok(Number.isNaN(parsed[0].messages[0]), 'NaN value should be preserved');
        assert.strictEqual(parsed[0].messages[1], Infinity, 'Infinity value should be preserved');
        assert.strictEqual(parsed[0].messages[2], -Infinity, 'Negative Infinity value should be preserved');
    });
});