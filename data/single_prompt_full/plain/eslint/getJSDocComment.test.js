const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;
const linter = new Linter();

describe('eslint.SourceCode.prototype.getJSDocComment', function() {
    // Helper function to create AST from code
    function parseCode(code) {
        return linter.verify(code, {
            parserOptions: { ecmaVersion: 2020 }
        });
    }

    function createSourceCode(code) {
        return new eslint.SourceCode({
            text: code,
            ast: parseCode(code)
        });
    }

    it('should return null for nodes without JSDoc comments', function() {
        const code = 'const x = 42;';
        const sourceCode = createSourceCode(code);
        const variableDeclarator = sourceCode.ast.body[0].declarations[0];
        
        const result = sourceCode.getJSDocComment(variableDeclarator);
        assert.strictEqual(result, null);
    });

    it('should find JSDoc for FunctionDeclaration', function() {
        const code = `
            /**
             * Adds two numbers
             * @param {number} a
             * @param {number} b
             * @returns {number}
             */
            function add(a, b) {
                return a + b;
            }
        `;
        const sourceCode = createSourceCode(code);
        const functionNode = sourceCode.ast.body[0];
        
        const result = sourceCode.getJSDocComment(functionNode);
        assert.ok(result);
        assert.strictEqual(result.type, 'Block');
        assert.ok(result.value.startsWith('*'));
    });

    it('should find JSDoc for exported FunctionDeclaration', function() {
        const code = `
            /**
             * Adds two numbers
             * @param {number} a
             * @param {number} b
             * @returns {number}
             */
            export function add(a, b) {
                return a + b;
            }
        `;
        const sourceCode = createSourceCode(code);
        const exportNode = sourceCode.ast.body[0];
        const functionNode = exportNode.declaration;
        
        const result = sourceCode.getJSDocComment(functionNode);
        assert.ok(result);
        assert.strictEqual(result.type, 'Block');
        assert.ok(result.value.startsWith('*'));
    });

    it('should find JSDoc for ClassDeclaration', function() {
        const code = `
            /**
             * Represents a person
             */
            class Person {
                constructor() {}
            }
        `;
        const sourceCode = createSourceCode(code);
        const classNode = sourceCode.ast.body[0];
        
        const result = sourceCode.getJSDocComment(classNode);
        assert.ok(result);
        assert.strictEqual(result.type, 'Block');
        assert.ok(result.value.startsWith('*'));
    });

    it('should find JSDoc for ClassExpression', function() {
        const code = `
            const Person = class {
                /**
                 * Creates a person
                 */
                constructor() {}
            };
        `;
        const sourceCode = createSourceCode(code);
        const classNode = sourceCode.ast.body[0].declarations[0].init;
        
        const result = sourceCode.getJSDocComment(classNode);
        assert.ok(result);
        assert.strictEqual(result.type, 'Block');
        assert.ok(result.value.startsWith('*'));
    });

    it('should find JSDoc for FunctionExpression assigned to variable', function() {
        const code = `
            /**
             * Multiplies two numbers
             */
            const multiply = function(a, b) {
                return a * b;
            };
        `;
        const sourceCode = createSourceCode(code);
        const functionNode = sourceCode.ast.body[0].declarations[0].init;
        
        const result = sourceCode.getJSDocComment(functionNode);
        assert.ok(result);
        assert.strictEqual(result.type, 'Block');
        assert.ok(result.value.startsWith('*'));
    });

    it('should not find JSDoc if comment is too far away', function() {
        const code = `
            /**
             * This comment is too far from the function
             */

            // Some other code

            function foo() {}
        `;
        const sourceCode = createSourceCode(code);
        const functionNode = sourceCode.ast.body[1];
        
        const result = sourceCode.getJSDocComment(functionNode);
        assert.strictEqual(result, null);
    });

    it('should return null for unsupported node types', function() {
        const code = 'const x = 42;';
        const sourceCode = createSourceCode(code);
        const literalNode = sourceCode.ast.body[0].declarations[0].init;
        
        const result = sourceCode.getJSDocComment(literalNode);
        assert.strictEqual(result, null);
    });
});
