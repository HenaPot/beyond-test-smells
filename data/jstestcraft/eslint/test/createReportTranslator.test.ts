const assert = require('assert');
const { createReportTranslator } = require('/UT/dataset/eslint/lib/linter/report-translator.js');

// Mock dependencies and utility functions
const mockNormalizeMultiArgReportCall = (...args) => ({
    messageId: args[0]?.messageId || null,
    message: args[0]?.message || null,
    node: args[0]?.node || null,
    loc: args[0]?.loc || null,
    suggest: args[0]?.suggest || null,
    data: args[0]?.data || null,
});

const mockNormalizeReportLoc = (descriptor) => descriptor.loc || null;
const mockNormalizeFixes = (descriptor, sourceCode) => descriptor.fix || null;
const mockMapSuggestions = (descriptor, sourceCode, messages) => descriptor.suggest || [];

const mockInterpolate = (message, data) => {
    if (!data) return message;
    return Object.keys(data).reduce((result, key) => {
        return result.replace(`{{${key}}}`, data[key]);
    }, message);
};

const mockCreateProblem = (problem) => problem;

const mockValidateSuggestions = (suggestions, messages) => {
    if (!Array.isArray(suggestions)) {
        throw new TypeError('Suggestions must be an array.');
    }
};

// Mock metadata
const mockMetadata = {
    ruleId: 'mock-rule',
    severity: 2,
    messageIds: {
        validMessageId: 'Mock message for validMessageId.',
    },
    sourceCode: {
        getLoc: (node) => ({ start: { line: 1, column: 1 }, end: { line: 2, column: 1 } }),
    },
    disableFixes: false,
    language: 'en',
};

// Mock function replacements in the module
function assertValidNodeInfo(descriptor) {
    if (!descriptor.node) {
        throw new TypeError('Invalid node information provided.');
    }
}

// Helper function to create an instance of the report translator
function getReportTranslator(metadata) {
    return createReportTranslator(metadata);
}

// Mocha tests
describe('createReportTranslator', () => {
    let reportTranslator;

    beforeEach(() => {
        reportTranslator = getReportTranslator({
            ...mockMetadata,
            messageIds: mockMetadata.messageIds,
        });
    });

    it('should return a function when called', () => {
        assert.strictEqual(typeof reportTranslator, 'function');
    });

    describe('reportTranslator function', () => {
        it('should correctly handle valid messageId and return a problem object', () => {
            const descriptor = {
                messageId: 'validMessageId',
                node: {},
            };

            const result = reportTranslator(descriptor);

            assert.strictEqual(result.ruleId, 'mock-rule');
            assert.strictEqual(result.severity, 2);
            assert.strictEqual(result.message, 'Mock message for validMessageId.');
            assert.strictEqual(result.messageId, 'validMessageId');
            assert.deepStrictEqual(result.loc, { start: { line: 1, column: 1 }, end: { line: 2, column: 1 } });
        });

        it('should throw an error if messageId is provided but no messages are present', () => {
            const descriptor = {
                messageId: 'missingMessageId',
                node: {},
            };

            reportTranslator = getReportTranslator({ ...mockMetadata, messageIds: null });

            assert.throws(() => reportTranslator(descriptor), {
                name: 'TypeError',
                message: 'context.report() called with a messageId, but no messages were present in the rule metadata.',
            });
        });

        it('should throw an error if both messageId and message are provided', () => {
            const descriptor = {
                messageId: 'validMessageId',
                message: 'Some message',
                node: {},
            };

            assert.throws(() => reportTranslator(descriptor), {
                name: 'TypeError',
                message: 'context.report() called with a message and a messageId. Please only pass one.',
            });
        });

        it('should throw an error if messageId is not found in messages', () => {
            const descriptor = {
                messageId: 'invalidMessageId',
                node: {},
            };

            assert.throws(() => reportTranslator(descriptor), {
                name: 'TypeError',
                message: `context.report() called with a messageId of 'invalidMessageId' which is not present in the 'messages' config: ${JSON.stringify(mockMetadata.messageIds, null, 2)}`,
            });
        });

        it('should correctly handle a valid message without messageId', () => {
            const descriptor = {
                message: 'Custom message',
                node: {},
            };

            const result = reportTranslator(descriptor);

            assert.strictEqual(result.message, 'Custom message');
            assert.strictEqual(result.messageId, undefined);
        });

        it('should throw an error if neither messageId nor message is provided', () => {
            const descriptor = {
                node: {},
            };

            assert.throws(() => reportTranslator(descriptor), {
                name: 'TypeError',
                message: 'Missing `message` property in report() call; add a message that describes the linting problem.',
            });
        });

        it('should validate suggestions correctly', () => {
            const descriptor = {
                messageId: 'validMessageId',
                node: {},
                suggest: ['suggestion1', 'suggestion2'],
            };

            const result = reportTranslator(descriptor);

            assert.deepStrictEqual(result.suggestions, ['suggestion1', 'suggestion2']);
        });

        it('should throw an error if suggestions are invalid', () => {
            const descriptor = {
                messageId: 'validMessageId',
                node: {},
                suggest: 'not-an-array',
            };

            assert.throws(() => reportTranslator(descriptor), {
                name: 'TypeError',
                message: 'Suggestions must be an array.',
            });
        });

        it('should handle disableFixes correctly', () => {
            reportTranslator = getReportTranslator({ ...mockMetadata, disableFixes: true });

            const descriptor = {
                messageId: 'validMessageId',
                node: {},
            };

            const result = reportTranslator(descriptor);

            assert.strictEqual(result.fix, null);
            assert.deepStrictEqual(result.suggestions, []);
        });

        it('should throw an error for invalid node information', () => {
            const descriptor = {
                messageId: 'validMessageId',
            };

            assert.throws(() => reportTranslator(descriptor), {
                name: 'TypeError',
                message: 'Invalid node information provided.',
            });
        });
    });
});