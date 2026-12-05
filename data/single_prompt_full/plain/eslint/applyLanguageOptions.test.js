const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.applyLanguageOptions', () => {
    let sourceCode;

    beforeEach(() => {
        // Create a new SourceCode instance for each test
        sourceCode = new eslint.SourceCode('', {});
    });

    it('should merge ecmaVersion globals, commonjs globals, and custom globals', () => {
        const languageOptions = {
            ecmaVersion: 5,
            sourceType: 'commonjs',
            globals: {
                customGlobal: true
            }
        };

        sourceCode.applyLanguageOptions(languageOptions);

        const varsCache = sourceCode[caches].get('vars');
        const configGlobals = varsCache.get('configGlobals');

        // Check ecmaVersion globals (ES5)
        assert.strictEqual(typeof configGlobals.JSON, 'object');
        assert.strictEqual(typeof configGlobals.Math, 'object');
        
        // Check commonjs globals
        assert.strictEqual(configGlobals.require, true);
        assert.strictEqual(configGlobals.exports, true);
        
        // Check custom globals
        assert.strictEqual(configGlobals.customGlobal, true);
    });

    it('should not include commonjs globals when sourceType is not commonjs', () => {
        const languageOptions = {
            ecmaVersion: 6,
            sourceType: 'module',
            globals: {}
        };

        sourceCode.applyLanguageOptions(languageOptions);

        const varsCache = sourceCode[caches].get('vars');
        const configGlobals = varsCache.get('configGlobals');

        // ES6 globals should be present
        assert.strictEqual(typeof configGlobals.Promise, 'function');
        
        // CommonJS globals should not be present
        assert.strictEqual(configGlobals.require, undefined);
        assert.strictEqual(configGlobals.exports, undefined);
    });

    it('should handle no custom globals', () => {
        const languageOptions = {
            ecmaVersion: 5,
            sourceType: 'script'
        };

        sourceCode.applyLanguageOptions(languageOptions);

        const varsCache = sourceCode[caches].get('vars');
        const configGlobals = varsCache.get('configGlobals');

        // ES5 globals should be present
        assert.strictEqual(typeof configGlobals.Date, 'function');
        
        // No custom globals should be present
        assert.strictEqual(Object.keys(configGlobals).every(key => 
            key in getGlobalsForEcmaVersion(5)
        ), true);
    });

    it('should create a null-prototype object', () => {
        const languageOptions = {
            ecmaVersion: 2020,
            sourceType: 'module'
        };

        sourceCode.applyLanguageOptions(languageOptions);

        const varsCache = sourceCode[caches].get('vars');
        const configGlobals = varsCache.get('configGlobals');

        assert.strictEqual(Object.getPrototypeOf(configGlobals), null);
    });

    it('should handle ecmaVersion being undefined', () => {
        const languageOptions = {
            sourceType: 'script',
            globals: {
                testGlobal: true
            }
        };

        sourceCode.applyLanguageOptions(languageOptions);

        const varsCache = sourceCode[caches].get('vars');
        const configGlobals = varsCache.get('configGlobals');

        // Should still get custom globals
        assert.strictEqual(configGlobals.testGlobal, true);
        
        // Should not have any ecmaVersion-specific globals
        assert.strictEqual(configGlobals.JSON, undefined);
        assert.strictEqual(configGlobals.Promise, undefined);
    });
});

// Helper function to access the private caches symbol
const caches = Object.getOwnPropertySymbols(eslint.SourceCode.prototype)
    .find(symbol => symbol.toString() === 'Symbol(caches)');

// Mock implementation of getGlobalsForEcmaVersion for testing purposes
function getGlobalsForEcmaVersion(ecmaVersion) {
    const globals = {};
    
    if (ecmaVersion >= 5) {
        Object.assign(globals, {
            JSON: {},
            Math: {},
            Date: function() {},
            parseInt: function() {},
            parseFloat: function() {}
        });
    }
    
    if (ecmaVersion >= 6) {
        Object.assign(globals, {
            Promise: function() {},
            Symbol: function() {},
            Map: function() {},
            Set: function() {}
        });
    }
    
    if (ecmaVersion >= 2020) {
        Object.assign(globals, {
            globalThis: {}
        });
    }
    
    return globals;
}
