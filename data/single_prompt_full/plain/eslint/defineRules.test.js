const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.defineRules', function() {
    let linter;

    beforeEach(function() {
        linter = new Linter();
    });

    it('should define multiple rules at once', function() {
        const rulesToDefine = {
            'test-rule-1': { create: () => ({}) },
            'test-rule-2': { create: () => ({}) }
        };

        linter.defineRules(rulesToDefine);

        // Verify the rules were actually defined
        assert.strictEqual(typeof linter.getRules().get('test-rule-1'), 'object');
        assert.strictEqual(typeof linter.getRules().get('test-rule-2'), 'object');
    });

    it('should throw when called with invalid config', function() {
        // Create a Linter instance without the required config
        const invalidLinter = new Linter();
        delete invalidLinter.config;

        assert.throws(() => {
            invalidLinter.defineRules({ 'test-rule': { create: () => ({}) } });
        }, /Expected an ESLint config/);
    });

    it('should handle empty rules object', function() {
        assert.doesNotThrow(() => {
            linter.defineRules({});
        });

        assert.strictEqual(linter.getRules().size, 0);
    });

    it('should overwrite existing rules with the same name', function() {
        const rule1 = { create: () => ({}) };
        const rule2 = { create: () => ({}) };

        linter.defineRule('test-rule', rule1);
        linter.defineRules({ 'test-rule': rule2 });

        // Verify the rule was overwritten
        assert.notStrictEqual(
            linter.getRules().get('test-rule'),
            rule1
        );
        assert.strictEqual(
            linter.getRules().get('test-rule'),
            rule2
        );
    });
});
