// Import the necessary modules for testing
const assert = require('assert');
const path = require('path');

// Locate the file to test
const utilPath = path.resolve('/UT/dataset/bluebird/src/util.js');

// Import the function to test
const { env } = require(utilPath);

// Mocking the 'hasEnvVariables' variable
let hasEnvVariables;

// Mock process.env for testing
const originalProcessEnv = process.env;

describe('env function tests', function() {
    beforeEach(function() {
        // Reset the process.env to its original state before each test
        process.env = { ...originalProcessEnv };
        hasEnvVariables = false;
    });

    afterEach(function() {
        // Restore the original process.env after each test
        process.env = originalProcessEnv;
    });

    it('should return the value of an environment variable when hasEnvVariables is true', function() {
        hasEnvVariables = true;
        process.env.TEST_VAR = 'test_value';
        const result = env('TEST_VAR');
        assert.strictEqual(result, 'test_value', 'Returned value should match the environment variable');
    });

    it('should return undefined when hasEnvVariables is false', function() {
        const result = env('TEST_VAR');
        assert.strictEqual(result, undefined, 'Should return undefined when hasEnvVariables is false');
    });

    it('should return undefined if the environment variable does not exist', function() {
        hasEnvVariables = true;
        const result = env('NON_EXISTENT_VAR');
        assert.strictEqual(result, undefined, 'Should return undefined for non-existent environment variables');
    });

    it('should handle environment variables with empty string values', function() {
        hasEnvVariables = true;
        process.env.EMPTY_VAR = '';
        const result = env('EMPTY_VAR');
        assert.strictEqual(result, '', 'Should return an empty string for environment variables with empty values');
    });

    it('should be case-sensitive for environment variable keys', function() {
        hasEnvVariables = true;
        process.env.CaseSensitiveVar = 'value';
        const resultLowerCase = env('casesensitivevar');
        const resultExactCase = env('CaseSensitiveVar');
        assert.strictEqual(resultLowerCase, undefined, 'Should return undefined for case mismatch');
        assert.strictEqual(resultExactCase, 'value', 'Should return the correct value for exact case match');
    });

    it('should correctly handle non-string environment variable values', function() {
        hasEnvVariables = true;
        process.env.NUMERIC_VAR = 123;
        const result = env('NUMERIC_VAR');
        assert.strictEqual(result, '123', 'Should convert non-string values to strings');
    });

    it('should not throw errors when process.env is null or undefined', function() {
        process.env = null;
        assert.doesNotThrow(() => env('TEST_VAR'), 'Should not throw an error when process.env is null');

        process.env = undefined;
        assert.doesNotThrow(() => env('TEST_VAR'), 'Should not throw an error when process.env is undefined');
    });

    it('should handle process.env with unexpected data types', function() {
        process.env = { NUMERIC_KEY: 42, OBJECT_KEY: { nested: 'value' } };
        hasEnvVariables = true;
        assert.strictEqual(env('NUMERIC_KEY'), '42', 'Should convert number to string');
        assert.strictEqual(env('OBJECT_KEY'), '[object Object]', 'Should convert object to string');
    });
});