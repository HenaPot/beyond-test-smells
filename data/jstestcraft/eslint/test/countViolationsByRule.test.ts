// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { countViolationsByRule } = require(path.resolve('/UT/dataset/eslint/lib/services/suppressions-service.js'));

describe('SuppressionsService', () => {
    describe('countViolationsByRule', () => {

        it('should handle an empty array of messages correctly', () => {
            const result = countViolationsByRule([]);
            assert.deepStrictEqual(result, {}, 'Result should be an empty object for no messages');
        });

        it('should count violations correctly for a single rule', () => {
            const messages = [
                { severity: 2, ruleId: 'rule-1' },
                { severity: 2, ruleId: 'rule-1' }
            ];
            const result = countViolationsByRule(messages);
            assert.strictEqual(result['rule-1'].count, 2, 'Count should be 2 for rule-1');
        });

        it('should count violations correctly for multiple rules', () => {
            const messages = [
                { severity: 2, ruleId: 'rule-1' },
                { severity: 2, ruleId: 'rule-2' },
                { severity: 2, ruleId: 'rule-1' }
            ];
            const result = countViolationsByRule(messages);
            assert.strictEqual(result['rule-1'].count, 2, 'Count should be 2 for rule-1');
            assert.strictEqual(result['rule-2'].count, 1, 'Count should be 1 for rule-2');
        });

        it('should ignore messages with severity less than 2', () => {
            const messages = [
                { severity: 1, ruleId: 'rule-1' },
                { severity: 2, ruleId: 'rule-1' }
            ];
            const result = countViolationsByRule(messages);
            assert.strictEqual(result['rule-1'].count, 1, 'Count should be 1 for rule-1, ignoring lower severity');
        });

        it('should ignore messages without a ruleId', () => {
            const messages = [
                { severity: 2, ruleId: 'rule-1' },
                { severity: 2 }
            ];
            const result = countViolationsByRule(messages);
            assert.strictEqual(result['rule-1'].count, 1, 'Count should be 1 for rule-1, ignoring messages without ruleId');
        });

        it('should handle null and undefined messages gracefully', () => {
            const messages = [null, undefined, { severity: 2, ruleId: 'rule-1' }];
            const result = countViolationsByRule(messages);
            assert.strictEqual(result['rule-1'].count, 1, 'Count should be 1 for rule-1, ignoring null and undefined');
        });

        it('should handle mixed data types within messages array', () => {
            const messages = [
                { severity: 2, ruleId: 'rule-1' },
                'invalid message',
                123,
                { severity: 2, ruleId: 'rule-1' }
            ];
            const result = countViolationsByRule(messages);
            assert.strictEqual(result['rule-1'].count, 2, 'Count should be 2 for rule-1, ignoring invalid types');
        });

        it('should return an empty object if no valid messages are provided', () => {
            const messages = [
                { severity: 1, ruleId: null },
                undefined,
                123
            ];
            const result = countViolationsByRule(messages);
            assert.deepStrictEqual(result, {}, 'Result should be an empty object if no valid messages');
        });

        it('should not mutate the input array', () => {
            const messages = [
                { severity: 2, ruleId: 'rule-1' },
                { severity: 2, ruleId: 'rule-2' }
            ];
            const messagesCopy = JSON.parse(JSON.stringify(messages));
            countViolationsByRule(messages);
            assert.deepStrictEqual(messages, messagesCopy, 'Original messages array should not be mutated');
        });

    });
});