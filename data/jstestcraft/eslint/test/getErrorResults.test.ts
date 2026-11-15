const assert = require('assert');
const CLIEngine = require('/UT/dataset/eslint/lib/cli-engine/cli-engine.js');

// Mock function to simulate isErrorMessage behavior
function isErrorMessage(message) {
    return message.severity === 'error';
}

describe('CLIEngine.getErrorResults', function() {
    it('should return an empty array when given no results', function() {
        const results = [];
        const output = CLIEngine.getErrorResults(results);
        assert.deepStrictEqual(output, []);
    });

    it('should filter out results with no error messages', function() {
        const results = [
            {
                messages: [{ severity: 'warning' }],
                suppressedMessages: [],
                fixableErrorCount: 0,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.deepStrictEqual(output, []);
    });

    it('should return results only containing error messages', function() {
        const results = [
            {
                messages: [
                    { severity: 'error' },
                    { severity: 'warning' },
                ],
                suppressedMessages: [
                    { severity: 'error' }
                ],
                fixableErrorCount: 1,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.strictEqual(output.length, 1);
        assert.strictEqual(output[0].messages.length, 1);
        assert.strictEqual(output[0].suppressedMessages.length, 1);
        assert.strictEqual(output[0].errorCount, 1);
        assert.strictEqual(output[0].warningCount, 0);
        assert.strictEqual(output[0].fixableErrorCount, 1);
        assert.strictEqual(output[0].fixableWarningCount, 0);
    });

    it('should handle multiple results with mixed messages', function() {
        const results = [
            {
                messages: [
                    { severity: 'error' },
                    { severity: 'warning' },
                ],
                suppressedMessages: [],
                fixableErrorCount: 1,
            },
            {
                messages: [
                    { severity: 'error' },
                    { severity: 'error' },
                ],
                suppressedMessages: [{ severity: 'warning' }],
                fixableErrorCount: 2,
            },
            {
                messages: [
                    { severity: 'warning' }
                ],
                suppressedMessages: [],
                fixableErrorCount: 0,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.strictEqual(output.length, 2);
        assert.strictEqual(output[0].errorCount, 1);
        assert.strictEqual(output[1].errorCount, 2);
    });

    it('should handle edge cases with empty messages and suppressedMessages arrays', function() {
        const results = [
            {
                messages: [],
                suppressedMessages: [],
                fixableErrorCount: 0,
            },
            {
                messages: [{ severity: 'error' }],
                suppressedMessages: [],
                fixableErrorCount: 1,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.strictEqual(output.length, 1);
        assert.strictEqual(output[0].errorCount, 1);
    });

    it('should return an empty array if all results have errors in suppressedMessages but not in messages', function() {
        const results = [
            {
                messages: [{ severity: 'warning' }],
                suppressedMessages: [{ severity: 'error' }],
                fixableErrorCount: 0,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.deepStrictEqual(output, []);
    });

    it('should handle results with null or undefined messages', function() {
        const results = [
            {
                messages: null,
                suppressedMessages: undefined,
                fixableErrorCount: 0,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.deepStrictEqual(output, []);
    });

    it('should correctly count fixable errors and warnings', function() {
        const results = [
            {
                messages: [{ severity: 'error' }],
                suppressedMessages: [],
                fixableErrorCount: 2,
            }
        ];
        const output = CLIEngine.getErrorResults(results);
        assert.strictEqual(output[0].fixableErrorCount, 2);
        assert.strictEqual(output[0].fixableWarningCount, 0);
    });
});