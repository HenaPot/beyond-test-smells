const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter', () => {
    describe('constructor', () => {
        it('should initialize with default config', () => {
            const linter = new Linter();
            assert.ok(linter instanceof Linter);
            assert.strictEqual(linter.version, require('eslint/package.json').version);
        });

        it('should initialize with custom config', () => {
            const warningService = new (require('eslint/lib/linter/warning-service'))();
            const linter = new Linter({
                cwd: '/test/path',
                configType: 'eslintrc',
                flags: [],
                warningService
            });
            assert.ok(linter instanceof Linter);
        });

        it('should throw error for unknown flags', () => {
            assert.throws(() => {
                new Linter({ flags: ['unknown-flag'] });
            }, /Unknown flag 'unknown-flag'/);
        });
    });

    describe('hasFlag', () => {
        it('should return true for active flags', () => {
            const linter = new Linter({ flags: ['allowInlineConfig'] });
            assert.strictEqual(linter.hasFlag('allowInlineConfig'), true);
        });

        it('should return false for inactive flags', () => {
            const linter = new Linter();
            assert.strictEqual(linter.hasFlag('non-existent-flag'), false);
        });
    });

    describe('verify', () => {
        it('should lint code with empty config', () => {
            const linter = new Linter();
            const messages = linter.verify('var foo;', {});
            assert.ok(Array.isArray(messages));
        });

        it('should lint code with basic rule', () => {
            const linter = new Linter();
            linter.defineRule('no-var', {
                create(context) {
                    return {
                        VariableDeclaration(node) {
                            if (node.kind === 'var') {
                                context.report({
                                    node,
                                    message: 'Unexpected var, use let or const instead.'
                                });
                            }
                        }
                    };
                }
            });

            const messages = linter.verify('var foo;', {
                rules: {
                    'no-var': 'error'
                }
            });

            assert.strictEqual(messages.length, 1);
            assert.strictEqual(messages[0].ruleId, 'no-var');
        });

        it('should handle syntax errors', () => {
            const linter = new Linter();
            const messages = linter.verify('var foo = ;', {});
            assert.strictEqual(messages.length, 1);
            assert.strictEqual(messages[0].fatal, true);
        });
    });

    describe('verifyAndFix', () => {
        it('should fix code when possible', () => {
            const linter = new Linter();
            linter.defineRule('semi', {
                create(context) {
                    return {
                        VariableDeclaration(node) {
                            const lastToken = context.getLastToken(node);
                            if (lastToken.value !== ';') {
                                context.report({
                                    node,
                                    message: 'Missing semicolon.',
                                    fix(fixer) {
                                        return fixer.insertTextAfter(lastToken, ';');
                                    }
                                });
                            }
                        }
                    };
                }
            });

            const result = linter.verifyAndFix('var foo', {
                rules: {
                    'semi': 'error'
                }
            }, { fix: true });

            assert.strictEqual(result.fixed, true);
            assert.strictEqual(result.output, 'var foo;');
            assert.ok(Array.isArray(result.messages));
        });
    });

    describe('getSourceCode', () => {
        it('should return SourceCode after verify', () => {
            const linter = new Linter();
            linter.verify('var foo;', {});
            const sourceCode = linter.getSourceCode();
            assert.ok(sourceCode);
            assert.strictEqual(typeof sourceCode.text, 'string');
        });
    });

    describe('defineRule/defineRules', () => {
        it('should allow defining rules', () => {
            const linter = new Linter();
            const rule = {
                create(context) {
                    return {};
                }
            };

            linter.defineRule('test-rule', rule);
            linter.defineRules({
                'test-rule-2': rule,
                'test-rule-3': rule
            });

            const rules = linter.getRules();
            assert.ok(rules.has('test-rule'));
            assert.ok(rules.has('test-rule-2'));
            assert.ok(rules.has('test-rule-3'));
        });
    });

    describe('defineParser', () => {
        it('should allow defining parsers', () => {
            const linter = new Linter();
            const parser = {
                parse() {
                    return { type: 'Program', body: [] };
                }
            };

            linter.defineParser('test-parser', parser);
            // Can't directly test parserMap is private, so test by verifying code that uses it
            const messages = linter.verify('var foo;', {
                parser: 'test-parser'
            });
            assert.ok(Array.isArray(messages));
        });
    });
});
