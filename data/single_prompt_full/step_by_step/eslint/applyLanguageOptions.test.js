const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;
const { globals } = require('eslint/conf/globals');

describe('SourceCode.prototype.applyLanguageOptions', () => {
    let sourceCode;
    let originalCache;

    beforeEach(() => {
        sourceCode = new SourceCode('', {});
        originalCache = sourceCode[caches].get('vars');
    });

    afterEach(() => {
        sourceCode[caches].get('vars').clear();
    });

    it('should combine globals from ecmaVersion and custom globals', () => {
        const languageOptions = {
            ecmaVersion: 5,
            globals: { foo: true }
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.ok(result.foo);
        assert.ok(result.Array); // From ES5 globals
    });

    it('should add commonjs globals when sourceType is commonjs', () => {
        const languageOptions = {
            ecmaVersion: 5,
            sourceType: 'commonjs',
            globals: {}
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.ok(result.module); // From commonjs globals
        assert.ok(result.require); // From commonjs globals
    });

    it('should not add commonjs globals for non-commonjs source', () => {
        const languageOptions = {
            ecmaVersion: 5,
            sourceType: 'script',
            globals: {}
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.strictEqual(result.module, undefined);
        assert.strictEqual(result.require, undefined);
    });

    it('should handle missing ecmaVersion', () => {
        const languageOptions = {
            globals: { foo: true }
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.ok(result.foo);
        assert.strictEqual(Object.keys(result).length, 1);
    });

    it('should give precedence to custom globals', () => {
        const languageOptions = {
            ecmaVersion: 5,
            globals: { Array: false } // Override native global
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.strictEqual(result.Array, false);
    });

    it('should handle empty globals object', () => {
        const languageOptions = {
            ecmaVersion: 5,
            globals: {}
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.ok(result.Array); // From ES5 globals
        assert.strictEqual(Object.keys(result).length > 0, true);
    });

    it('should create object with null prototype', () => {
        const languageOptions = {
            ecmaVersion: 5,
            globals: { foo: true }
        };

        sourceCode.applyLanguageOptions(languageOptions);
        const result = sourceCode[caches].get('vars').get('configGlobals');

        assert.strictEqual(Object.getPrototypeOf(result), null);
    });
});
