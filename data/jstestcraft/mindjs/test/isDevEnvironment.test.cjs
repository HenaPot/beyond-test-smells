// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isDevEnvironment } = require('/UT/dataset/mindjs/packages/common/src/utils/env.utils.js');

// Mocha test suite
describe('isDevEnvironment', function() {
    
    // Before each test, backup the original NODE_ENV
    const originalNodeEnv = process.env.NODE_ENV;

    afterEach(() => {
        // Restore the original NODE_ENV after each test to avoid side effects
        process.env.NODE_ENV = originalNodeEnv;
    });

    it('should return true when NODE_ENV is "dev"', function() {
        // Set environment variable
        process.env.NODE_ENV = 'dev';
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), true);
    });

    it('should return true when NODE_ENV is "development"', function() {
        // Set environment variable
        process.env.NODE_ENV = 'development';
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), true);
    });
    
    it('should return true when NODE_ENV is undefined', function() {
        // Unset environment variable
        delete process.env.NODE_ENV;
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), true);
    });

    it('should return false when NODE_ENV is "production"', function() {
        // Set environment variable
        process.env.NODE_ENV = 'production';
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), false);
    });

    it('should return false when NODE_ENV is an empty string', function() {
        // Set environment variable
        process.env.NODE_ENV = '';
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), false);
    });

    it('should return false when NODE_ENV is a random string', function() {
        // Set environment variable
        process.env.NODE_ENV = 'randomString';
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), false);
    });

    it('should handle null NODE_ENV (return false)', function() {
        // Manually set NODE_ENV to null
        process.env.NODE_ENV = null;
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), false);
    });

    it('should handle non-string NODE_ENV (return false)', function() {
        // Manually set NODE_ENV to a number
        process.env.NODE_ENV = 123;
        
        // Check the function output
        assert.strictEqual(isDevEnvironment(), false);
    });
});