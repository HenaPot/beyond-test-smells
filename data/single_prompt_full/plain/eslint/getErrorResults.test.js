const assert = require('assert');
const eslint = require('eslint');

describe('ESLint.getErrorResults', function() {
    // Helper function to create mock results
    function createMockResult(filePath, errorMessages, warningMessages, suppressedErrorMessages = []) {
        return {
            filePath,
            messages: [
                ...errorMessages.map(msg => ({ severity: 2, message: msg })),
                ...warningMessages.map(msg => ({ severity: 1, message: msg }))
            ],
            suppressedMessages: suppressedErrorMessages.map(msg => ({ severity: 2, message: msg })),
            errorCount: errorMessages.length,
            warningCount: warningMessages.length,
            fixableErrorCount: 0,
            fixableWarningCount: 0
        };
    }

    it('should filter out results with only warnings', function() {
        const results = [
            createMockResult('file1.js', [], ['warning1']),
            createMockResult('file2.js', [], ['warning2'])
        ];

        const filtered = new eslint.ESLint().getErrorResults(results);
        assert.strictEqual(filtered.length, 0);
    });

    it('should include results with errors', function() {
        const results = [
            createMockResult('file1.js', ['error1'], ['warning1']),
            createMockResult('file2.js', [], ['warning2']),
            createMockResult('file3.js', ['error2', 'error3'], [])
        ];

        const filtered = new eslint.ESLint().getErrorResults(results);
        assert.strictEqual(filtered.length, 2);
        assert.strictEqual(filtered[0].filePath, 'file1.js');
        assert.strictEqual(filtered[0].errorCount, 1);
        assert.strictEqual(filtered[0].warningCount, 0);
        assert.strictEqual(filtered[1].filePath, 'file3.js');
        assert.strictEqual(filtered[1].errorCount, 2);
        assert.strictEqual(filtered[1].warningCount, 0);
    });

    it('should filter messages to only include errors', function() {
        const results = [
            createMockResult('file1.js', ['error1', 'error2'], ['warning1'], ['suppressedError'])
        ];

        const filtered = new eslint.ESLint().getErrorResults(results);
        assert.strictEqual(filtered.length, 1);
        assert.strictEqual(filtered[0].messages.length, 2);
        assert.strictEqual(filtered[0].messages[0].message, 'error1');
        assert.strictEqual(filtered[0].messages[1].message, 'error2');
        assert.strictEqual(filtered[0].suppressedMessages.length, 1);
        assert.strictEqual(filtered[0].suppressedMessages[0].message, 'suppressedError');
    });

    it('should preserve fixable counts', function() {
        const result = {
            filePath: 'file1.js',
            messages: [{ severity: 2, message: 'error1' }],
            suppressedMessages: [],
            errorCount: 1,
            warningCount: 0,
            fixableErrorCount: 1,
            fixableWarningCount: 0
        };

        const filtered = new eslint.ESLint().getErrorResults([result]);
        assert.strictEqual(filtered[0].fixableErrorCount, 1);
        assert.strictEqual(filtered[0].fixableWarningCount, 0);
    });

    it('should handle empty results array', function() {
        const filtered = new eslint.ESLint().getErrorResults([]);
        assert.strictEqual(filtered.length, 0);
    });
});
