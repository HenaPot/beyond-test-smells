// Import necessary modules for testing
const assert = require('assert');
const SuppressionsService = require('/UT/dataset/eslint/lib/services/suppressions-service.js');

describe('SuppressionsService', function() {
    describe('suppressMessagesByRule', function() {
        it('should suppress messages with the specified ruleId and update result', function() {
            const result = {
                messages: [
                    { ruleId: 'rule1', message: 'Message 1' },
                    { ruleId: 'rule2', message: 'Message 2' },
                    { ruleId: 'rule1', message: 'Message 3' },
                ],
                suppressedMessages: [],
            };

            SuppressionsService.suppressMessagesByRule(result, 'rule1');

            assert.deepStrictEqual(result.suppressedMessages, [
                { 
                    ruleId: 'rule1', 
                    message: 'Message 1',
                    suppressions: [
                        { kind: 'file', justification: '' }
                    ]
                },
                { 
                    ruleId: 'rule1', 
                    message: 'Message 3',
                    suppressions: [
                        { kind: 'file', justification: '' }
                    ]
                }
            ]);

            assert.deepStrictEqual(result.messages, [
                { ruleId: 'rule2', message: 'Message 2' }
            ]);
        });

        it('should handle scenario with no messages matching ruleId', function() {
            const result = {
                messages: [
                    { ruleId: 'rule2', message: 'Message 2' }
                ],
                suppressedMessages: []
            };

            SuppressionsService.suppressMessagesByRule(result, 'rule1');

            assert.deepStrictEqual(result.suppressedMessages, []);
            assert.deepStrictEqual(result.messages, [
                { ruleId: 'rule2', message: 'Message 2' }
            ]);
        });

        it('should handle scenario with empty messages array', function() {
            const result = {
                messages: [],
                suppressedMessages: []
            };

            SuppressionsService.suppressMessagesByRule(result, 'rule1');

            assert.deepStrictEqual(result.suppressedMessages, []);
            assert.deepStrictEqual(result.messages, []);
        });

        it('should correctly update suppressed messages when suppressedMessages is initially non-empty', function() {
            const result = {
                messages: [
                    { ruleId: 'rule1', message: 'Message 1' }
                ],
                suppressedMessages: [
                    { ruleId: 'rule3', message: 'Message 3', suppressions: [] }
                ]
            };

            SuppressionsService.suppressMessagesByRule(result, 'rule1');

            assert.deepStrictEqual(result.suppressedMessages, [
                { ruleId: 'rule3', message: 'Message 3', suppressions: [] },
                { 
                    ruleId: 'rule1', 
                    message: 'Message 1', 
                    suppressions: [
                        { kind: 'file', justification: '' }
                    ]
                }
            ]);

            assert.deepStrictEqual(result.messages, []);
        });

        it('should not modify result when result is null or undefined', function() {
            assert.doesNotThrow(() => {
                SuppressionsService.suppressMessagesByRule(null, 'rule1');
                SuppressionsService.suppressMessagesByRule(undefined, 'rule1');
            });
        });

        it('should not throw and keep structure when messages array contains invalid entries', function() {
            const result = {
                messages: [
                    { ruleId: 'rule1', message: 'Message 1' },
                    null,
                    undefined,
                    { ruleId: 'rule1', message: 'Message 2' }
                ],
                suppressedMessages: []
            };

            SuppressionsService.suppressMessagesByRule(result, 'rule1');

            assert.deepStrictEqual(result.suppressedMessages, [
                {
                    ruleId: 'rule1',
                    message: 'Message 1',
                    suppressions: [{ kind: 'file', justification: '' }]
                },
                {
                    ruleId: 'rule1',
                    message: 'Message 2',
                    suppressions: [{ kind: 'file', justification: '' }]
                }
            ]);

            assert.deepStrictEqual(result.messages, [
                null,
                undefined
            ]);
        });
    });
});