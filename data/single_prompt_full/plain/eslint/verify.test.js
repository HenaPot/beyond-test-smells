const assert = require('assert');
const eslint = require('eslint');
const { FlatConfigArray } = require('eslint/lib/flat-config-array');

describe('eslint.Linter.prototype.verify', () => {
    let linter;

    beforeEach(() => {
        linter = new eslint.Linter();
    });

    it('should verify code with flat config array', () => {
        const code = 'const x = 1;';
        const config = new FlatConfigArray({}, { basePath: process.cwd() });
        config.normalizeSync();

        const result = linter.verify(code, config);
        assert(Array.isArray(result), 'Should return an array of problems');
    });

    it('should verify code with eslintrc config object', () => {
        const code = 'const x = 1;';
        const config = {
            rules: {
                'no-unused-vars': 'error'
            },
            parserOptions: {
                ecmaVersion: 2020
            }
        };

        const result = linter.verify(code, config);
        assert(Array.isArray(result), 'Should return an array of problems');
        assert(result.some(problem => problem.ruleId === 'no-unused-vars'), 'Should find unused var error');
    });

    it('should accept filename as string parameter', () => {
        const code = 'const x = 1;';
        const config = {
            rules: {
                'no-unused-vars': 'error'
            }
        };
        const filename = 'test.js';

        const result = linter.verify(code, config, filename);
        assert(Array.isArray(result), 'Should return an array of problems');
    });

    it('should accept options object parameter', () => {
        const code = 'const x = 1;';
        const config = {
            rules: {
                'no-unused-vars': 'error'
            }
        };
        const options = {
            filename: 'test.js',
            allowInlineConfig: false
        };

        const result = linter.verify(code, config, options);
        assert(Array.isArray(result), 'Should return an array of problems');
    });

    it('should handle processor options', () => {
        const code = 'const x = 1;';
        const config = {
            rules: {
                'no-unused-vars': 'error'
            }
        };
        const options = {
            preprocess: text => [text],
            postprocess: messages => messages.flat()
        };

        const result = linter.verify(code, config, options);
        assert(Array.isArray(result), 'Should return an array of problems');
    });

    it('should work with null config', () => {
        const code = 'const x = 1;';
        const result = linter.verify(code, null);
        assert(Array.isArray(result), 'Should return an array of problems');
    });

    it('should work with undefined config', () => {
        const code = 'const x = 1;';
        const result = linter.verify(code, undefined);
        assert(Array.isArray(result), 'Should return an array of problems');
    });

    it('should work with undefined options', () => {
        const code = 'const x = 1;';
        const config = { rules: {} };
        const result = linter.verify(code, config, undefined);
        assert(Array.isArray(result), 'Should return an array of problems');
    });
});
