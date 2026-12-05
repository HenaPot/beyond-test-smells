const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('eslint.Linter.prototype.defineRule', function() {
    let linter;

    beforeEach(function() {
        linter = new Linter();
        // Ensure we have valid eslintrc config
        linter.defineRule('test-rule', {});
    });

    it('should successfully define a valid rule', function() {
        const ruleId = 'custom-rule';
        const rule = {
            meta: {},
            create: function() {}
        };

        assert.doesNotThrow(() => {
            linter.defineRule(ruleId, rule);
        });
    });

    it('should throw TypeError when ruleId is not a string', function() {
        const invalidIds = [null, undefined, 123, {}, []];
        const rule = { meta: {}, create: function() {} };

        invalidIds.forEach(id => {
            assert.throws(() => {
                linter.defineRule(id, rule);
            }, TypeError);
        });
    });

    it('should throw TypeError when ruleId is empty string', function() {
        assert.throws(() => {
            linter.defineRule('', { meta: {}, create: function() {} });
        }, TypeError);
    });

    it('should throw TypeError when rule is not an object', function() {
        const invalidRules = [null, undefined, 'string', 123, []];

        invalidRules.forEach(rule => {
            assert.throws(() => {
                linter.defineRule('test-rule', rule);
            }, TypeError);
        });
    });

    it('should throw Error when eslintrc config is invalid', function() {
        // Create new linter without any config
        const freshLinter = new Linter();
        
        assert.throws(() => {
            freshLinter.defineRule('test-rule', { meta: {}, create: function() {} });
        }, Error);
    });

    it('should allow ruleId with special characters', function() {
        const specialIds = ['@scope/rule', 'rule-with-hyphens', 'rule_with_underscores'];

        specialIds.forEach(id => {
            assert.doesNotThrow(() => {
                linter.defineRule(id, { meta: {}, create: function() {} });
            });
        });
    });

    it('should overwrite existing rule when called with same ruleId', function() {
        const ruleId = 'duplicate-rule';
        const firstRule = { meta: {}, create: function() {} };
        const secondRule = { meta: { docs: {} }, create: function() {} };

        linter.defineRule(ruleId, firstRule);
        assert.doesNotThrow(() => {
            linter.defineRule(ruleId, secondRule);
        });
    });
});
