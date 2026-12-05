const assert = require('assert');
const path = require('path');
const { describe, it, beforeEach } = require('mocha');
const sinon = require('sinon');
const eslint = require('eslint');

describe('ESLint.prototype.loadFormatter', () => {
    let eslintInstance;

    beforeEach(() => {
        eslintInstance = new eslint.ESLint();
    });

    it('should load default "stylish" formatter when no name provided', async () => {
        const formatter = await eslintInstance.loadFormatter();
        assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should throw when name is not a string', async () => {
        await assert.rejects(
            () => eslintInstance.loadFormatter(123),
            {
                name: 'Error',
                message: "'name' must be a string"
            }
        );
    });

    it('should load built-in formatter when name matches', async () => {
        const formatter = await eslintInstance.loadFormatter('compact');
        assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should handle Windows-style paths', async () => {
        const formatter = await eslintInstance.loadFormatter('some\\path\\formatter');
        // Just verify it doesn't throw - actual loading would fail in test environment
        assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should load from npm package when name matches pattern', async () => {
        // Mock require.resolve to simulate installed npm package
        const originalResolve = require.resolve;
        sinon.stub(require, 'resolve').callsFake((name) => {
            if (name.startsWith('eslint-formatter-fake')) {
                return path.join(__dirname, 'fixtures', 'fake-formatter.js');
            }
            return originalResolve(name);
        });

        try {
            const formatter = await eslintInstance.loadFormatter('fake-package');
            assert.strictEqual(typeof formatter.format, 'function');
        } finally {
            require.resolve.restore();
        }
    });

    it('should throw with helpful message for removed formatters', async () => {
        // Add a fake removed formatter for testing
        const privateMembers = require('eslint/lib/eslint/eslint-helpers').privateMembers;
        const instanceData = privateMembers.get(eslintInstance);
        const originalRemovedFormatters = instanceData.removedFormatters;
        
        try {
            instanceData.removedFormatters = new Set(['old-formatter']);
            
            await assert.rejects(
                () => eslintInstance.loadFormatter('old-formatter'),
                {
                    message: /The old-formatter formatter is no longer part of core ESLint/
                }
            );
        } finally {
            instanceData.removedFormatters = originalRemovedFormatters;
        }
    });

    it('should throw when formatter is not a function', async () => {
        // Create a test formatter file that exports non-function
        const testFormatterPath = path.join(__dirname, 'fixtures', 'bad-formatter.js');
        
        await assert.rejects(
            () => eslintInstance.loadFormatter(testFormatterPath),
            {
                name: 'TypeError',
                message: /Formatter must be a function/
            }
        );
    });

    it('should format results correctly', async () => {
        const formatter = await eslintInstance.loadFormatter('stylish');
        const mockResults = [
            { filePath: 'file1.js', messages: [], errorCount: 0, warningCount: 0 },
            { filePath: 'file2.js', messages: [], errorCount: 0, warningCount: 0 }
        ];
        
        const output = formatter.format(mockResults, {});
        assert.strictEqual(typeof output, 'string');
    });
});
