const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.defineRules', function() {
    let linter;

    beforeEach(function() {
        linter = new Linter();
        // Ensure the linter is properly configured for rule definition
        linter.defineRule('existing-rule', {});
    });

    it('should define multiple rules from an object', function() {
        const rules = {
            'test-rule-1': { meta: {}, create: () => ({}) },
            'test-rule-2': { meta: {}, create: () => ({}) }
        };

        linter.defineRules(rules);

        assert.ok(linter.getRules().get('test-rule-1'));
        assert.ok(linter.getRules().get('test-rule-2'));
    });

    it('should do nothing when given an empty object', function() {
        const originalRules = new Map(linter.getRules());
        linter.defineRules({});

        assert.deepStrictEqual(originalRules, linter.getRules());
    });

    it('should preserve existing rules when adding new ones', function() {
        const originalRules = new Map(linter.getRules());
        const rules = {
            'new-rule': { meta: {}, create: () => ({}) }
        };

        linter.defineRules(rules);

        assert.ok(linter.getRules().get('existing-rule'));
        assert.ok(linter.getRules().get('new-rule'));
        assert.strictEqual(linter.getRules().size, originalRules.size + 1);
    });

    it('should throw when called with non-object argument', function() {
        assert.throws(() => {
            linter.defineRules('not-an-object');
        }, TypeError);
    });

    it('should throw when called with null or undefined', function() {
        assert.throws(() => {
            linter.defineRules(null);
        }, TypeError);

        assert.throws(() => {
            linter.defineRules(undefined);
        }, TypeError);
    });

    it('should define rules with falsy but valid rule implementations', function() {
        const rules = {
            'false-rule': false,
            'null-rule': null,
            'empty-rule': {}
        };

        linter.defineRules(rules);

        assert.strictEqual(linter.getRules().get('false-rule'), false);
        assert.strictEqual(linter.getRules().get('null-rule'), null);
        assert.deepStrictEqual(linter.getRules().get('empty-rule'), {});
    });
});
