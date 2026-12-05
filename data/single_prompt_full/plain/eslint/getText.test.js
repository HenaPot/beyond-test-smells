const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getText', () => {
    let sourceCode;

    before(() => {
        // Create a SourceCode instance with sample text
        const text = 'function foo() { return 42; }';
        const ast = new eslint.Linter().verify(text, {
            parserOptions: { ecmaVersion: 2020 },
        }).ast;

        sourceCode = new eslint.SourceCode({
            text,
            ast,
        });
    });

    it('should return the entire text when node is null or undefined', () => {
        const expected = 'function foo() { return 42; }';
        assert.strictEqual(sourceCode.getText(), expected);
        assert.strictEqual(sourceCode.getText(null), expected);
        assert.strictEqual(sourceText.getText(undefined), expected);
    });

    it('should return the node text when called with only node parameter', () => {
        const node = sourceCode.ast.body[0]; // FunctionDeclaration
        assert.strictEqual(sourceCode.getText(node), 'function foo() { return 42; }');

        const returnNode = node.body.body[0]; // ReturnStatement
        assert.strictEqual(sourceCode.getText(returnNode), 'return 42');
    });

    it('should include additional characters before the node when beforeCount is specified', () => {
        const node = sourceCode.ast.body[0].body.body[0]; // ReturnStatement
        assert.strictEqual(sourceCode.getText(node, 5), ' { return 42');
        assert.strictEqual(sourceCode.getText(node, 100), 'function foo() { return 42');
    });

    it('should include additional characters after the node when afterCount is specified', () => {
        const node = sourceCode.ast.body[0].body.body[0]; // ReturnStatement
        assert.strictEqual(sourceCode.getText(node, 0, 3), 'return 42; }');
        assert.strictEqual(sourceCode.getText(node, 0, 100), 'return 42; }');
    });

    it('should handle both beforeCount and afterCount together', () => {
        const node = sourceCode.ast.body[0].body.body[0]; // ReturnStatement
        assert.strictEqual(sourceCode.getText(node, 5, 3), ' { return 42; }');
    });

    it('should not go beyond text boundaries when beforeCount is too large', () => {
        const node = sourceCode.ast.body[0].body.body[0]; // ReturnStatement
        assert.strictEqual(sourceCode.getText(node, 1000), 'function foo() { return 42');
    });

    it('should not go beyond text boundaries when afterCount is too large', () => {
        const node = sourceCode.ast.body[0].body.body[0]; // ReturnStatement
        assert.strictEqual(sourceCode.getText(node, 0, 1000), 'return 42; }');
    });
});
