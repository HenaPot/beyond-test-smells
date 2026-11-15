const assert = require('assert');
const { calculateStatsPerFile } = require('/UT/dataset/eslint/lib/eslint/eslint-helpers.js');

describe('calculateStatsPerFile', function() {
    
    it('should return all zeros for an empty messages array', function() {
        const messages = [];
        const expected = {
            errorCount: 0,
            fatalErrorCount: 0,
            warningCount: 0,
            fixableErrorCount: 0,
            fixableWarningCount: 0
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should correctly count errors and warnings', function() {
        const messages = [
            { severity: 2, fatal: false },
            { severity: 1, fatal: false },
            { severity: 2, fatal: true },
            { severity: 1, fatal: false }
        ];
        const expected = {
            errorCount: 2,
            fatalErrorCount: 1,
            warningCount: 2,
            fixableErrorCount: 0,
            fixableWarningCount: 0
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should correctly count fixable errors and warnings', function() {
        const messages = [
            { severity: 2, fatal: false, fix: true },
            { severity: 1, fatal: false, fix: true },
            { severity: 2, fatal: true, fix: true },
            { severity: 1, fatal: false, fix: false }
        ];
        const expected = {
            errorCount: 2,
            fatalErrorCount: 1,
            warningCount: 2,
            fixableErrorCount: 2,
            fixableWarningCount: 1
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should handle messages with null and undefined values gracefully', function() {
        const messages = [
            { severity: 2, fatal: undefined, fix: null },
            { severity: null, fatal: false, fix: undefined },
        ];
        const expected = {
            errorCount: 1,
            fatalErrorCount: 0,
            warningCount: 1,
            fixableErrorCount: 0,
            fixableWarningCount: 0
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should handle messages with incorrect types gracefully', function() {
        const messages = [
            { severity: '2', fatal: true, fix: true },
            { severity: '1', fatal: false, fix: 'true' }
        ];
        const expected = {
            errorCount: 0,
            fatalErrorCount: 0,
            warningCount: 0,
            fixableErrorCount: 0,
            fixableWarningCount: 0
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should handle boundary conditions correctly', function() {
        const messages = [
            { severity: 2, fatal: false, fix: false },
            { severity: 2, fatal: true, fix: false },
            { severity: 1, fatal: false, fix: false },
            { severity: 1, fatal: false, fix: true }
        ];
        const expected = {
            errorCount: 2,
            fatalErrorCount: 1,
            warningCount: 2,
            fixableErrorCount: 0,
            fixableWarningCount: 1
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should return zeros for NaN severity values', function() {
        const messages = [
            { severity: NaN, fatal: false, fix: false }
        ];
        const expected = {
            errorCount: 0,
            fatalErrorCount: 0,
            warningCount: 0,
            fixableErrorCount: 0,
            fixableWarningCount: 0
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should handle large number of messages without performance issues', function() {
        const messages = new Array(10000).fill({ severity: 2, fatal: false, fix: true });
        const expected = {
            errorCount: 10000,
            fatalErrorCount: 0,
            warningCount: 0,
            fixableErrorCount: 10000,
            fixableWarningCount: 0
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

    it('should return correct stats when all messages are fixable', function() {
        const messages = [
            { severity: 2, fatal: false, fix: true },
            { severity: 1, fatal: false, fix: true },
            { severity: 2, fatal: true, fix: true }
        ];
        const expected = {
            errorCount: 2,
            fatalErrorCount: 1,
            warningCount: 1,
            fixableErrorCount: 2,
            fixableWarningCount: 1
        };
        const result = calculateStatsPerFile(messages);
        assert.deepStrictEqual(result, expected);
    });

});