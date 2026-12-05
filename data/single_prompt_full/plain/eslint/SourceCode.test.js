const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode', () => {
    describe('constructor', () => {
        it('should create instance with string text', () => {
            const text = 'const x = 1;';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: text.length } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.strictEqual(sourceCode.text, text);
            assert.strictEqual(sourceCode.ast, ast);
            assert.strictEqual(sourceCode.hasBOM, false);
        });

        it('should create instance with config object', () => {
            const text = 'const x = 1;';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: text.length } }
            };

            const sourceCode = new SourceCode({
                text,
                ast,
                hasBOM: false,
                parserServices: {},
                scopeManager: null,
                visitorKeys: null
            });

            assert.strictEqual(sourceCode.text, text);
            assert.strictEqual(sourceCode.ast, ast);
        });

        it('should handle BOM in text', () => {
            const text = '\uFEFFconst x = 1;';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: text.length } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.strictEqual(sourceCode.hasBOM, true);
            assert.strictEqual(sourceCode.text, text.slice(1));
        });
    });

    describe('getText', () => {
        it('should return full text when no node provided', () => {
            const text = 'const x = 1;';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: text.length } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.strictEqual(sourceCode.getText(), text);
        });

        it('should return text for node', () => {
            const text = 'const x = 1;';
            const node = {
                type: 'VariableDeclaration',
                range: [0, 11],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 11 } }
            };
            const ast = {
                type: 'Program',
                body: [node],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: text.length } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.strictEqual(sourceCode.getText(node), 'const x = 1');
        });
    });

    describe('getLines', () => {
        it('should split text into lines', () => {
            const text = 'line1\nline2\nline3';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 3, column: 5 } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.deepStrictEqual(sourceCode.getLines(), ['line1', 'line2', 'line3']);
        });
    });

    describe('getLocFromIndex', () => {
        it('should return correct location for index', () => {
            const text = 'line1\nline2\nline3';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 3, column: 5 } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.deepStrictEqual(sourceCode.getLocFromIndex(7), { line: 2, column: 1 });
        });

        it('should throw for invalid index', () => {
            const text = 'line1';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 5 } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.throws(() => sourceCode.getLocFromIndex(-1), RangeError);
            assert.throws(() => sourceCode.getLocFromIndex(10), RangeError);
        });
    });

    describe('getIndexFromLoc', () => {
        it('should return correct index for location', () => {
            const text = 'line1\nline2\nline3';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 3, column: 5 } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.strictEqual(sourceCode.getIndexFromLoc({ line: 2, column: 1 }), 7);
        });

        it('should throw for invalid location', () => {
            const text = 'line1';
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 5 } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.throws(() => sourceCode.getIndexFromLoc({ line: 0, column: 0 }), RangeError);
            assert.throws(() => sourceCode.getIndexFromLoc({ line: 2, column: 0 }), RangeError);
            assert.throws(() => sourceCode.getIndexFromLoc({ line: 1, column: 10 }), RangeError);
        });
    });

    describe('getAllComments', () => {
        it('should return all comments from AST', () => {
            const text = '/* comment */ const x = 1;';
            const comment = {
                type: 'Block',
                value: ' comment ',
                range: [0, 13],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 13 } }
            };
            const ast = {
                type: 'Program',
                body: [],
                tokens: [],
                comments: [comment],
                range: [0, text.length],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: text.length } }
            };

            const sourceCode = new SourceCode(text, ast);
            assert.deepStrictEqual(sourceCode.getAllComments(), [comment]);
        });
    });
});
