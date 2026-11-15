// Import the required modules
const assert = require('assert');
const path = require('path');
const { createRequire } = require('module');

// Import the function to be tested using absolute path
const resolve = require('/UT/dataset/eslint/lib/shared/relative-module-resolver.js').resolve;

describe('resolve', function() {
    const testModulePath = path.resolve(__dirname, 'testModule.js'); // Path for test
    const nonExistentModulePath = path.resolve(__dirname, 'nonExistentModule.js');

    beforeEach(function() {
        // Set up any necessary preconditions here
    });

    afterEach(function() {
        // Clean up any necessary postconditions here
    });

    it('should resolve existing module from a valid relative path', function() {
        const moduleName = 'fs'; // A core Node.js module
        const resolvedPath = resolve(moduleName, __filename);
        
        assert.strictEqual(resolvedPath, require.resolve(moduleName)); // Compare with Node's require.resolve
    });

    it('should throw an error when trying to resolve a non-existent module', function() {
        assert.throws(() => {
            resolve('non-existent-module', __filename);
        }, /Cannot find module/);
    });

    it('should throw an error if the relative path is invalid', function() {
        assert.throws(() => {
            resolve('fs', nonExistentModulePath);
        }, /Cannot find module/);
    });

    it('should handle relative path being null', function() {
        assert.throws(() => {
            resolve('fs', null);
        }, /The "path" argument must be of type string/);
    });

    it('should handle module name being null', function() {
        assert.throws(() => {
            resolve(null, __filename);
        }, /The "request" argument must be of type string/);
    });

    it('should handle both module name and relative path being null', function() {
        assert.throws(() => {
            resolve(null, null);
        }, /The "request" argument must be of type string/);
    });

    it('should resolve a local module with relative path', function() {
        const localModule = './relative-module'; // Assume this module exists
        const resolvedPath = resolve(localModule, __dirname);
        
        assert.ok(resolvedPath.endsWith('relative-module.js'));
    });

    it('should handle an empty string as module name', function() {
        assert.throws(() => {
            resolve('', __filename);
        }, /The "request" argument must be of type string/);
    });

    it('should handle an empty string as relative path', function() {
        assert.throws(() => {
            resolve('fs', '');
        }, /Cannot find module/);
    });

    it('should handle paths with special characters or escape sequences', function() {
        const specialCharPath = path.resolve(__dirname, 'test_special!@#$%^&*()_+module.js');
        assert.throws(() => {
            resolve('module', specialCharPath);
        }, /Cannot find module/);
    });

    it('should handle very long module names', function() {
        const longModuleName = 'a'.repeat(1000);
        assert.throws(() => {
            resolve(longModuleName, __filename);
        }, /Cannot find module/);
    });
});