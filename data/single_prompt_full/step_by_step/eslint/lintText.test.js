const assert = require('assert');
const eslint = require('eslint');
const path = require('path');

describe('ESLint.prototype.lintText', function() {
    let ESLint;

    before(function() {
        ESLint = new eslint.ESLint();
    });

    describe('Input validation', function() {
        it('should throw when code is not a string', async function() {
            await assert.rejects(
                async () => ESLint.lintText(123),
                { message: "'code' must be a string" }
            );
        });

        it('should throw when options is not an object', async function() {
            await assert.rejects(
                async () => ESLint.lintText('code', 'options'),
                { message: "'options' must be an object, null, or undefined" }
            );
        });

        it('should throw when unknown options are provided', async function() {
            await assert.rejects(
                async () => ESLint.lintText('code', { unknownOption: true }),
                { message: "'options' must not include the unknown option(s): unknownOption" }
            );
        });
    });

    describe('Options validation', function() {
        it('should throw when filePath is not a non-empty string', async function() {
            await assert.rejects(
                async () => ESLint.lintText('code', { filePath: '' }),
                { message: "'options.filePath' must be a non-empty string or undefined" }
            );

            await assert.rejects(
                async () => ESLint.lintText('code', { filePath: 123 }),
                { message: "'options.filePath' must be a non-empty string or undefined" }
            );
        });

        it('should throw when warnIgnored is not a boolean', async function() {
            await assert.rejects(
                async () => ESLint.lintText('code', { warnIgnored: 'true' }),
                { message: "'options.warnIgnored' must be a boolean or undefined" }
            );
        });
    });

    describe('Basic functionality', function() {
        it('should lint code successfully with default options', async function() {
            const result = await ESLint.lintText('const x = 1;');
            assert.ok(Array.isArray(result));
            assert.ok(result.length > 0);
        });

        it('should handle empty string input', async function() {
            const result = await ESLint.lintText('');
            assert.ok(Array.isArray(result));
            assert.ok(result.length > 0);
        });

        it('should accept valid filePath option', async function() {
            const result = await ESLint.lintText('const x = 1;', { filePath: 'test.js' });
            assert.ok(Array.isArray(result));
            assert.ok(result.length > 0);
        });

        it('should accept absolute filePath', async function() {
            const absPath = path.resolve('test.js');
            const result = await ESLint.lintText('const x = 1;', { filePath: absPath });
            assert.ok(Array.isArray(result));
            assert.ok(result.length > 0);
        });

        it('should accept warnIgnored option', async function() {
            const result = await ESLint.lintText('const x = 1;', { warnIgnored: true });
            assert.ok(Array.isArray(result));
            assert.ok(result.length > 0);
        });
    });

    describe('Ignored files', function() {
        it('should handle ignored files when warnIgnored is true', async function() {
            // Create a file that would be ignored by ESLint
            const result = await ESLint.lintText('const x = 1;', { 
                filePath: 'node_modules/ignored.js',
                warnIgnored: true 
            });
            assert.ok(Array.isArray(result));
            assert.ok(result.length > 0);
            assert.strictEqual(result[0].messages.length, 0);
        });

        it('should not warn about ignored files when warnIgnored is false', async function() {
            const result = await ESLint.lintText('const x = 1;', { 
                filePath: 'node_modules/ignored.js',
                warnIgnored: false 
            });
            assert.ok(Array.isArray(result));
            assert.strictEqual(result.length, 1);
            assert.strictEqual(result[0].messages.length, 0);
        });
    });
});
