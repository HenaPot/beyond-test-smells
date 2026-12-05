const assert = require('assert');
const eslint = require('eslint');
const RuleTester = eslint.RuleTester;

describe('RuleTester.prototype.run', function() {
    let ruleTester;

    beforeEach(function() {
        ruleTester = new RuleTester();
    });

    it('should throw when rule is missing or invalid', function() {
        assert.throws(
            () => ruleTester.run('test-rule', null, { valid: [], invalid: [] }),
            /Rule must be an object with a `create` method/
        );
        assert.throws(
            () => ruleTester.run('test-rule', {}, { valid: [], invalid: [] }),
            /Rule must be an object with a `create` method/
        );
    });

    it('should throw when test object is missing or invalid', function() {
        const validRule = { create: () => {} };
        
        assert.throws(
            () => ruleTester.run('test-rule', validRule, null),
            /Could not find test scenario object/
        );
        assert.throws(
            () => ruleTester.run('test-rule', validRule, 'invalid'),
            /Could not find test scenario object/
        );
    });

    it('should throw when required scenarios are missing', function() {
        const validRule = { create: () => {} };
        
        assert.throws(
            () => ruleTester.run('test-rule', validRule, {}),
            /Could not find any valid test scenarios.*Could not find any invalid test scenarios/
        );
        assert.throws(
            () => ruleTester.run('test-rule', validRule, { valid: [] }),
            /Could not find any invalid test scenarios/
        );
    });

    it('should handle empty valid and invalid arrays', function() {
        const validRule = { create: () => {} };
        
        // Should not throw despite being empty arrays
        assert.doesNotThrow(
            () => ruleTester.run('test-rule', validRule, { valid: [], invalid: [] })
        );
    });

    it('should process basic valid test case', function() {
        const rule = {
            create: () => ({
                Program: () => {}
            })
        };
        
        ruleTester.run('test-rule', rule, {
            valid: ['var foo = 1;'],
            invalid: []
        });
        // No assertions needed as the test will fail if any validation fails
    });

    it('should process basic invalid test case', function() {
        const rule = {
            create: () => ({
                Program: (node) => {
                    if (node.body.length === 0) {
                        return {
                            message: 'Empty program',
                            loc: node.loc.start
                        };
                    }
                }
            })
        };
        
        ruleTester.run('test-rule', rule, {
            valid: [],
            invalid: [
                {
                    code: '',
                    errors: [{ message: 'Empty program' }]
                }
            ]
        });
    });

    it('should handle test case with before/after hooks', function() {
        const rule = {
            create: () => ({
                Program: () => {}
            })
        };
        
        let hookCalled = false;
        
        ruleTester.run('test-rule', rule, {
            valid: [
                {
                    code: 'var foo = 1;',
                    before: () => { hookCalled = true; }
                }
            ],
            invalid: []
        });
        
        assert.strictEqual(hookCalled, true);
    });

    it('should validate error objects with full properties', function() {
        const rule = {
            meta: {
                messages: {
                    testMessage: 'Test message'
                }
            },
            create: () => ({
                Program: (node) => ({
                    messageId: 'testMessage',
                    loc: node.loc.start
                })
            })
        };
        
        ruleTester.run('test-rule', rule, {
            valid: [],
            invalid: [
                {
                    code: 'var foo = 1;',
                    errors: [
                        {
                            messageId: 'testMessage',
                            line: 1,
                            column: 1,
                            endLine: 1,
                            endColumn: 4
                        }
                    ]
                }
            ]
        });
    });

    it('should validate suggestions in error objects', function() {
        const rule = {
            meta: {
                messages: {
                    testMessage: 'Test message',
                    suggestionMessage: 'Remove var'
                }
            },
            create: () => ({
                Program: (node) => ({
                    messageId: 'testMessage',
                    loc: node.loc.start,
                    suggest: [
                        {
                            messageId: 'suggestionMessage',
                            output: 'foo = 1;'
                        }
                    ]
                })
            })
        };
        
        ruleTester.run('test-rule', rule, {
            valid: [],
            invalid: [
                {
                    code: 'var foo = 1;',
                    output: 'foo = 1;',
                    errors: [
                        {
                            messageId: 'testMessage',
                            suggestions: [
                                {
                                    messageId: 'suggestionMessage',
                                    output: 'foo = 1;'
                                }
                            ]
                        }
                    ]
                }
            ]
        });
    });

    it('should validate autofix output', function() {
        const rule = {
            create: () => ({
                Program: (node) => {
                    return {
                        fix: (fixer) => fixer.removeRange([0, 4])
                    };
                }
            })
        };
        
        ruleTester.run('test-rule', rule, {
            valid: [],
            invalid: [
                {
                    code: 'var foo = 1;',
                    output: 'foo = 1;',
                    errors: 1
                }
            ]
        });
    });
});
