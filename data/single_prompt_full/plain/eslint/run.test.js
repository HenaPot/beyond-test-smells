const assert = require('assert');
const eslint = require('eslint');
const { RuleTester } = eslint;

describe('RuleTester.prototype.run', function() {
    let ruleTester;

    beforeEach(function() {
        ruleTester = new RuleTester();
    });

    it('should throw TypeError when rule is not an object with create method', function() {
        assert.throws(
            () => ruleTester.run('test-rule', null, { valid: [], invalid: [] }),
            {
                name: 'TypeError',
                message: 'Rule must be an object with a `create` method'
            }
        );

        assert.throws(
            () => ruleTester.run('test-rule', {}, { valid: [], invalid: [] }),
            {
                name: 'TypeError',
                message: 'Rule must be an object with a `create` method'
            }
        );
    });

    it('should throw TypeError when test scenarios object is missing', function() {
        const validRule = {
            create: () => ({})
        };

        assert.throws(
            () => ruleTester.run('test-rule', validRule, null),
            {
                name: 'TypeError',
                message: 'Test Scenarios for rule test-rule : Could not find test scenario object'
            }
        );
    });

    it('should throw Error when required scenarios are missing', function() {
        const validRule = {
            create: () => ({})
        };

        assert.throws(
            () => ruleTester.run('test-rule', validRule, {}),
            {
                name: 'Error',
                message: 'Test Scenarios for rule test-rule is invalid:\nCould not find any valid test scenarios\nCould not find any invalid test scenarios'
            }
        );

        assert.throws(
            () => ruleTester.run('test-rule', validRule, { valid: [] }),
            {
                name: 'Error',
                message: 'Test Scenarios for rule test-rule is invalid:\nCould not find any invalid test scenarios'
            }
        );
    });

    describe('with valid rule and test scenarios', function() {
        const mockRule = {
            create: () => ({
                Identifier: () => {}
            })
        };

        const mockTest = {
            valid: [
                'const x = 1;',
                {
                    code: 'let y = 2;',
                    name: 'let declaration'
                }
            ],
            invalid: [
                {
                    code: 'var z = 3;',
                    errors: 1
                },
                {
                    code: 'var w = 4;',
                    errors: [{ message: 'Use let or const instead.' }]
                }
            ]
        };

        it('should run without throwing for valid test cases', function() {
            assert.doesNotThrow(() => {
                ruleTester.run('mock-rule', mockRule, {
                    valid: mockTest.valid,
                    invalid: []
                });
            });
        });

        it('should run without throwing for invalid test cases', function() {
            assert.doesNotThrow(() => {
                ruleTester.run('mock-rule', mockRule, {
                    valid: [],
                    invalid: mockTest.invalid
                });
            });
        });

        it('should handle test hooks if provided', function() {
            let beforeCalled = false;
            let afterCalled = false;

            ruleTester.run('mock-rule', mockRule, {
                valid: [{
                    code: 'const x = 1;',
                    before() { beforeCalled = true; },
                    after() { afterCalled = true; }
                }],
                invalid: []
            });

            assert.ok(beforeCalled, 'before hook should be called');
            assert.ok(afterCalled, 'after hook should be called');
        });

        it('should detect duplicate test cases', function() {
            const duplicateTest = {
                code: 'const x = 1;',
                name: 'duplicate test'
            };

            assert.throws(
                () => ruleTester.run('mock-rule', mockRule, {
                    valid: [duplicateTest, duplicateTest],
                    invalid: []
                }),
                {
                    name: 'AssertionError',
                    message: 'detected duplicate test case'
                }
            );
        });
    });

    describe('with rule that modifies AST', function() {
        const astModifyingRule = {
            create: () => ({
                Identifier(node) {
                    // Modify the AST by adding a property
                    node.modified = true;
                }
            })
        };

        const testCase = {
            valid: ['const x = 1;'],
            invalid: []
        };

        it('should detect AST modifications', function() {
            assert.throws(
                () => ruleTester.run('ast-mod-rule', astModifyingRule, testCase),
                {
                    name: 'AssertionError',
                    message: 'Rule should not modify AST.'
                }
            );
        });
    });

    describe('with rule that has invalid schema', function() {
        const ruleWithInvalidSchema = {
            meta: {
                schema: {}
            },
            create: () => ({})
        };

        const testCase = {
            valid: ['const x = 1;'],
            invalid: []
        };

        it('should reject empty schema object', function() {
            assert.throws(
                () => ruleTester.run('invalid-schema-rule', ruleWithInvalidSchema, testCase),
                {
                    name: 'Error',
                    message: /`schema: \{\}` is a no-op/
                }
            );
        });
    });
});
