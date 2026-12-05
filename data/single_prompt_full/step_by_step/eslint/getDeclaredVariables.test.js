const assert = require('assert');
const eslint = require('eslint');
const { ESLint } = eslint;
const { SourceCode } = eslint;

describe('SourceCode.prototype.getDeclaredVariables', () => {
    let sourceCode;

    before(async () => {
        // Initialize ESLint and parse some sample code
        const linter = new ESLint();
        const results = await linter.lintText(`
            var a;
            let b;
            const c = 1;
            function d() {}
            class E {}
            try {} catch (e) {}
        `);
        sourceCode = new SourceCode(results[0].source, results[0].ast);
    });

    it('should return variables for VariableDeclaration (var)', () => {
        const varNode = sourceCode.ast.body[0];
        const variables = sourceCode.getDeclaredVariables(varNode);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'a');
    });

    it('should return variables for VariableDeclaration (let)', () => {
        const letNode = sourceCode.ast.body[1];
        const variables = sourceCode.getDeclaredVariables(letNode);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'b');
    });

    it('should return variables for VariableDeclaration (const)', () => {
        const constNode = sourceCode.ast.body[2];
        const variables = sourceCode.getDeclaredVariables(constNode);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'c');
    });

    it('should return variables for FunctionDeclaration', () => {
        const funcNode = sourceCode.ast.body[3];
        const variables = sourceCode.getDeclaredVariables(funcNode);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'd');
    });

    it('should return variables for ClassDeclaration', () => {
        const classNode = sourceCode.ast.body[4];
        const variables = sourceCode.getDeclaredVariables(classNode);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'E');
    });

    it('should return variables for CatchClause', () => {
        const tryNode = sourceCode.ast.body[5];
        const catchNode = tryNode.handler;
        const variables = sourceCode.getDeclaredVariables(catchNode);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'e');
    });

    it('should return empty array for nodes with no declarations', () => {
        const literalNode = { type: 'Literal', value: 42 };
        const variables = sourceCode.getDeclaredVariables(literalNode);
        assert.strictEqual(Array.isArray(variables), true);
        assert.strictEqual(variables.length, 0);
    });

    it('should throw for null/undefined input', () => {
        assert.throws(() => sourceCode.getDeclaredVariables(null));
        assert.throws(() => sourceCode.getDeclaredVariables(undefined));
    });

    it('should throw for non-node input', () => {
        assert.throws(() => sourceCode.getDeclaredVariables('not a node'));
        assert.throws(() => sourceCode.getDeclaredVariables(123));
    });

    it('should propagate errors from scopeManager', () => {
        const brokenSourceCode = new SourceCode('', {});
        assert.throws(() => brokenSourceCode.getDeclaredVariables({}));
    });
});
