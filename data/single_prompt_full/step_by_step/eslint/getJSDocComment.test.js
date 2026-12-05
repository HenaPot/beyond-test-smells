const assert = require('assert');
const eslint = require('eslint');

describe('getJSDocComment', function() {
    let sourceCode;

    beforeEach(function() {
        // Mock SourceCode instance with necessary methods
        sourceCode = new eslint.SourceCode();
        sourceCode.getTokenBefore = function(node, options) {
            // Simple mock implementation - real tests would set this up per test
            return this.tokenBefore || null;
        };
        sourceCode.getCommentsBefore = function() {
            return this.commentsBefore || [];
        };
    });

    function createNode(type, parent, loc = { start: { line: 5 }, end: { line: 5 } }) {
        return { type, parent, loc };
    }

    function createComment(value, loc) {
        return {
            type: 'Block',
            value,
            loc
        };
    }

    it('should return null for unsupported node types', function() {
        const node = createNode('VariableDeclaration');
        assert.strictEqual(sourceCode.getJSDocComment(node), null);
    });

    it('should find JSDoc for FunctionDeclaration', function() {
        const node = createNode('FunctionDeclaration');
        const comment = createComment('* JSDoc', { end: { line: 4 } });
        sourceCode.tokenBefore = comment;

        assert.strictEqual(sourceCode.getJSDocComment(node), comment);
    });

    it('should not find JSDoc if comment is too far away', function() {
        const node = createNode('FunctionDeclaration');
        const comment = createComment('* JSDoc', { end: { line: 3 } }); // 2 lines gap
        sourceCode.tokenBefore = comment;

        assert.strictEqual(sourceCode.getJSDocComment(node), null);
    });

    it('should not find JSDoc if comment doesnt start with asterisk', function() {
        const node = createNode('FunctionDeclaration');
        const comment = createComment(' Not JSDoc', { end: { line: 4 } });
        sourceCode.tokenBefore = comment;

        assert.strictEqual(sourceCode.getJSDocComment(node), null);
    });

    it('should find JSDoc for exported FunctionDeclaration', function() {
        const parent = { type: 'ExportNamedDeclaration' };
        const node = createNode('FunctionDeclaration', parent);
        const comment = createComment('* JSDoc', { end: { line: 4 } });
        sourceCode.tokenBefore = comment;

        assert.strictEqual(sourceCode.getJSDocComment(node), comment);
    });

    it('should find JSDoc for ClassExpression in parent context', function() {
        const grandParent = createNode('VariableDeclarator');
        const parent = createNode('VariableDeclaration', grandParent);
        const node = createNode('ClassExpression', parent);
        const comment = createComment('* JSDoc', { end: { line: 4 } });
        sourceCode.tokenBefore = comment;

        assert.strictEqual(sourceCode.getJSDocComment(node), comment);
    });

    it('should handle FunctionExpression in object property', function() {
        const parent = createNode('Property');
        const node = createNode('FunctionExpression', parent);
        const comment = createComment('* JSDoc', { end: { line: 4 } });
        sourceCode.tokenBefore = comment;
        sourceCode.commentsBefore = [comment];

        assert.strictEqual(sourceCode.getJSDocComment(node), comment);
    });

    it('should return null for ArrowFunction in CallExpression', function() {
        const parent = createNode('CallExpression');
        const node = createNode('ArrowFunctionExpression', parent);
        
        assert.strictEqual(sourceCode.getJSDocComment(node), null);
    });

    it('should walk up parents for ArrowFunction until finding comments', function() {
        const grandParent = createNode('VariableDeclarator');
        const parent = createNode('VariableDeclaration', grandParent);
        const node = createNode('ArrowFunctionExpression', parent);
        const comment = createComment('* JSDoc', { end: { line: 4 } });
        
        sourceCode.commentsBefore = [comment];
        sourceCode.tokenBefore = comment;

        assert.strictEqual(sourceCode.getJSDocComment(node), comment);
    });

    it('should return null when walking up reaches Program', function() {
        const parent = createNode('Program');
        const node = createNode('ArrowFunctionExpression', parent);
        
        assert.strictEqual(sourceCode.getJSDocComment(node), null);
    });
});
