const assert = require('assert');
const eslint = require('eslint');

// Helper function to create mock results
function createMockResult(filePath, messages = [], suppressedMessages = [], errorCount = 0, warningCount = 0, fixableErrorCount = 0, fixableWarningCount = 0) {
    return {
        filePath,
        messages,
        suppressedMessages,
        errorCount,
        warningCount,
        fixableErrorCount,
        fixableWarningCount,
        source: 'mock source'
    };
}

// Helper to create error/warning messages
function createMessage(ruleId, severity, message = 'mock message') {
    return { ruleId, severity, message };
}

describe('ESLint.getErrorResults', () => {
    it('should return empty array for empty input', () => {
        const results = [];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        assert.deepStrictEqual(filtered, []);
    });

    it('should filter out results with only warnings', () => {
        const results = [
            createMockResult('file1.js', [
                createMessage('rule1', 1) // warning
            ])
        ];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        assert.deepStrictEqual(filtered, []);
    });

    it('should keep results with errors and filter messages', () => {
        const results = [
            createMockResult('file1.js', [
                createMessage('rule1', 2), // error
                createMessage('rule2', 1)  // warning
            ], [], 1, 1)
        ];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        
        assert.strictEqual(filtered.length, 1);
        assert.strictEqual(filtered[0].messages.length, 1);
        assert.strictEqual(filtered[0].messages[0].severity, 2);
        assert.strictEqual(filtered[0].errorCount, 1);
        assert.strictEqual(filtered[0].warningCount, 0);
    });

    it('should filter suppressed messages too', () => {
        const results = [
            createMockResult('file1.js', 
                [createMessage('rule1', 2)], // error
                [createMessage('rule2', 1)]  // suppressed warning
            )
        ];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        
        assert.strictEqual(filtered.length, 1);
        assert.strictEqual(filtered[0].suppressedMessages.length, 0);
    });

    it('should preserve all non-message properties', () => {
        const results = [
            createMockResult('file1.js', [createMessage('rule1', 2)])
        ];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        
        assert.strictEqual(filtered[0].filePath, 'file1.js');
        assert.strictEqual(filtered[0].source, 'mock source');
    });

    it('should handle fixable counts correctly', () => {
        const results = [
            createMockResult('file1.js', 
                [createMessage('rule1', 2)], 
                [], 
                1, 0, 1, 0
            )
        ];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        
        assert.strictEqual(filtered[0].fixableErrorCount, 1);
        assert.strictEqual(filtered[0].fixableWarningCount, 0);
    });

    it('should return multiple results when they contain errors', () => {
        const results = [
            createMockResult('file1.js', [createMessage('rule1', 2)]),
            createMockResult('file2.js', [createMessage('rule1', 1)]), // warning only
            createMockResult('file3.js', [createMessage('rule1', 2)])
        ];
        const filtered = eslint.ESLint.prototype.getErrorResults(results);
        
        assert.strictEqual(filtered.length, 2);
        assert.strictEqual(filtered[0].filePath, 'file1.js');
        assert.strictEqual(filtered[1].filePath, 'file3.js');
    });
});
