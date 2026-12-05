const assert = require('assert');
const eslint = require('eslint');

describe('eslint.Linter.prototype.defineRule', function() {
    let linter;

    beforeEach(function() {
        linter = new eslint.Linter();
    });

    it('should define a new rule in the rule map', function() {
        const ruleId = 'test-rule';
        const rule = {
            meta: {
                type: 'problem',
                docs: {
                    description: 'Test rule',
                    recommended: true
                }
            },
            create(context) {
                return {};
            }
        };

        // Verify the rule doesn't exist initially
        assert.strictEqual(linter.getRules().get(ruleId), undefined);

        // Define the rule
        linter.defineRule(ruleId, rule);

        // Verify the rule was added
        const definedRule = linter.getRules().get(ruleId);
        assert.deepStrictEqual(definedRule, rule);
    });

    it('should throw when eslintrc config is not allowed', function() {
        // Create a linter with eslintrc disabled
        const noConfigLinter = new eslint.Linter({ cwd: __dirname, configType: 'flat' });

        const ruleId = 'test-rule';
        const rule = {
            meta: {},
            create() {}
        };

        assert.throws(
            () => noConfigLinter.defineRule(ruleId, rule),
            {
                name: 'Error',
                message: /ESLint's configuration files are disabled/
            }
        );
    });

    it('should overwrite an existing rule when defined again', function() {
        const ruleId = 'existing-rule';
        const firstRule = {
            meta: { type: 'suggestion' },
            create() {}
        };
        const secondRule = {
            meta: { type: 'problem' },
            create() {}
        };

        // Define first version of the rule
        linter.defineRule(ruleId, firstRule);
        assert.strictEqual(linter.getRules().get(ruleId).meta.type, 'suggestion');

        // Define second version of the rule
        linter.defineRule(ruleId, secondRule);
        assert.strictEqual(linter.getRules().get(ruleId).meta.type, 'problem');
    });

    it('should throw when ruleId is not a string', function() {
        assert.throws(
            () => linter.defineRule(null, {}),
            {
                name: 'TypeError',
                message: /Rule ID must be a string/
            }
        );
    });

    it('should throw when rule is not an object', function() {
        assert.throws(
            () => linter.defineRule('test-rule', 'not-an-object'),
            {
                name: 'TypeError',
                message: /Rule must be an object/
            }
        );
    });

    it('should throw when rule is missing create function', function() {
        const ruleId = 'invalid-rule';
        const invalidRule = {
            meta: {}
            // Missing create function
        };

        assert.throws(
            () => linter.defineRule(ruleId, invalidRule),
            {
                name: 'TypeError',
                message: /Rule must have a create function/
            }
        );
    });
});
