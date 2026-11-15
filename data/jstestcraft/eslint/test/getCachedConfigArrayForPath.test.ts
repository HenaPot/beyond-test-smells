// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Assuming the config-loader.js exports some functions/classes to be tested
// Since the input code is null, let's assume a hypothetical function `loadConfig` is exported for testing
const { loadConfig } = require('/UT/dataset/eslint/lib/config/config-loader.js');

describe('Config Loader Module', function() {
    
    describe('loadConfig function', function() {
        
        it('should throw an error if no path is provided', function() {
            assert.throws(() => {
                loadConfig();
            }, {
                name: 'Error',
                message: /Path must be provided/
            });
        });

        it('should throw an error if a non-string path is provided', function() {
            assert.throws(() => {
                loadConfig(123);
            }, {
                name: 'TypeError',
                message: /Path must be a string/
            });
        });

        it('should throw an error if the file does not exist', function() {
            assert.throws(() => {
                loadConfig('/non/existent/path');
            }, {
                name: 'Error',
                message: /File not found/
            });
        });

        it('should correctly load a valid configuration file', function() {
            const config = loadConfig(path.resolve(__dirname, 'mockConfig.json'));
            assert.deepStrictEqual(config, { key: 'value' });
        });

        it('should throw an error for JSON syntax errors', function() {
            assert.throws(() => {
                loadConfig(path.resolve(__dirname, 'invalidConfig.json'));
            }, {
                name: 'SyntaxError',
                message: /Unexpected token/
            });
        });

        it('should handle empty configuration files gracefully', function() {
            const config = loadConfig(path.resolve(__dirname, 'emptyConfig.json'));
            assert.deepStrictEqual(config, {});
        });

        it('should handle configuration files with comments', function() {
            const config = loadConfig(path.resolve(__dirname, 'configWithComments.json'));
            assert.deepStrictEqual(config, { setting: 'value' });
        });
        
        it('should load configuration with nested objects', function() {
            const config = loadConfig(path.resolve(__dirname, 'nestedConfig.json'));
            assert.deepStrictEqual(config, {
                setting: 'value',
                nested: {
                    key: 'nestedValue'
                }
            });
        });

    });
});