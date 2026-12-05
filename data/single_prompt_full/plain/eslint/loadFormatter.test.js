const assert = require('assert');
const { describe, it } = require('mocha');
const path = require('path');
const sinon = require('sinon');
const eslint = require('eslint');
const { ESLint } = eslint;

describe('ESLint.prototype.loadFormatter', () => {
    let eslintInstance;

    beforeEach(() => {
        eslintInstance = new ESLint({
            cwd: process.cwd()
        });
    });

    it('should load the default stylish formatter', async () => {
        const formatter = await eslintInstance.loadFormatter();
        assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should load a built-in formatter by name', async () => {
        const formatter = await eslintInstance.loadFormatter('compact');
        assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should throw error when name is not a string', async () => {
        try {
            await eslintInstance.loadFormatter(123);
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(error.message, "'name' must be a string");
        }
    });

    it('should throw error when formatter is not found', async () => {
        try {
            await eslintInstance.loadFormatter('nonexistent-formatter');
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert(error.message.includes('There was a problem loading formatter:'));
        }
    });

    it('should throw error for removed formatters with helpful message', async () => {
        const removedFormatterName = 'jslint-xml'; // Example of a removed formatter
        try {
            await eslintInstance.loadFormatter(removedFormatterName);
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(
                error.message,
                `The ${removedFormatterName} formatter is no longer part of core ESLint. Install it manually with \`npm install -D eslint-formatter-${removedFormatterName}\``
            );
        }
    });

    it('should handle Windows path separators', async () => {
        const formatter = await eslintInstance.loadFormatter('compact\\path');
        assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should throw error when formatter is not a function', async () => {
        // Mock the import to return a non-function formatter
        const originalImport = require('node:module').createRequire(import.meta.url).import;
        sinon.stub(require('node:module').createRequire(import.meta.url), 'import').resolves({ default: {} });

        try {
            await eslintInstance.loadFormatter('compact');
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(
                error.message,
                'Formatter must be a function, but got a object.'
            );
        } finally {
            require('node:module').createRequire(import.meta.url).import.restore();
        }
    });

    it('should load local file formatter when path contains slash', async () => {
        // Create a simple formatter file for testing
        const formatterPath = path.join(__dirname, 'test-formatter.js');
        const fs = require('fs');
        fs.writeFileSync(formatterPath, 'module.exports = () => "test output";');

        try {
            const formatter = await eslintInstance.loadFormatter(formatterPath);
            assert.strictEqual(typeof formatter.format, 'function');
            assert.strictEqual(formatter.format([]), 'test output');
        } finally {
            fs.unlinkSync(formatterPath);
        }
    });
});
