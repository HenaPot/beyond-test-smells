const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode', () => {
  const simpleText = 'var x = 1;\nconsole.log(x);\n';
  const simpleAST = {
    type: 'Program',
    body: [],
    range: [0, 25],
    loc: {
      start: { line: 1, column: 0 },
      end: { line: 2, column: 15 }
    },
    tokens: [],
    comments: []
  };

  describe('constructor', () => {
    it('should initialize with text and AST parameters', () => {
      const sourceCode = new SourceCode(simpleText, simpleAST);
      assert.strictEqual(sourceCode.text, simpleText);
      assert.strictEqual(sourceCode.ast, simpleAST);
    });

    it('should initialize with config object', () => {
      const sourceCode = new SourceCode({
        text: simpleText,
        ast: simpleAST,
        hasBOM: false
      });
      assert.strictEqual(sourceCode.text, simpleText);
      assert.strictEqual(sourceCode.ast, simpleAST);
    });

    it('should handle BOM in text', () => {
      const textWithBOM = '\uFEFF' + simpleText;
      const sourceCode = new SourceCode(textWithBOM, simpleAST);
      assert.strictEqual(sourceCode.hasBOM, true);
      assert.strictEqual(sourceCode.text, simpleText);
    });

    it('should throw for invalid AST', () => {
      assert.throws(() => {
        new SourceCode(simpleText, {});
      }, /Expected AST to have a range property/);
    });
  });

  describe('text and line utilities', () => {
    let sourceCode;

    beforeEach(() => {
      sourceCode = new SourceCode(simpleText, simpleAST);
    });

    it('should split lines correctly', () => {
      assert.deepStrictEqual(SourceCode.splitLines('a\nb\r\nc'), ['a', 'b', 'c']);
    });

    it('should get correct line count', () => {
      assert.strictEqual(sourceCode.lines.length, 2);
    });

    it('should get text for node', () => {
      const node = { range: [4, 5] };
      assert.strictEqual(sourceCode.getText(node), 'x');
    });

    it('should get full text when no node provided', () => {
      assert.strictEqual(sourceCode.getText(), simpleText);
    });
  });

  describe('location utilities', () => {
    let sourceCode;

    beforeEach(() => {
      sourceCode = new SourceCode(simpleText, simpleAST);
    });

    it('should convert index to location', () => {
      const loc = sourceCode.getLocFromIndex(5);
      assert.strictEqual(loc.line, 1);
      assert.strictEqual(loc.column, 5);
    });

    it('should convert location to index', () => {
      const index = sourceCode.getIndexFromLoc({ line: 1, column: 5 });
      assert.strictEqual(index, 5);
    });

    it('should throw for invalid index', () => {
      assert.throws(() => sourceCode.getLocFromIndex(-1), /Index out of range/);
    });

    it('should throw for invalid location', () => {
      assert.throws(() => sourceCode.getIndexFromLoc({ line: 0, column: 0 }), /Line number out of range/);
    });
  });

  describe('scope and AST utilities', () => {
    it('should get node by range index', () => {
      const ast = {
        ...simpleAST,
        body: [{
          type: 'VariableDeclaration',
          range: [0, 10],
          declarations: [{
            type: 'VariableDeclarator',
            range: [4, 9]
          }]
        }]
      };
      const sourceCode = new SourceCode(simpleText, ast);
      
      const node = sourceCode.getNodeByRangeIndex(5);
      assert.strictEqual(node.type, 'VariableDeclarator');
    });

    it('should handle scope requests', () => {
      const sourceCode = new SourceCode({
        text: simpleText,
        ast: simpleAST,
        scopeManager: {
          acquire: () => ({ type: 'global' }),
          scopes: [{ type: 'global' }]
        }
      });
      const scope = sourceCode.getScope(simpleAST);
      assert.strictEqual(scope.type, 'global');
    });
  });

  describe('comment and directive utilities', () => {
    it('should identify inline config comments', () => {
      const astWithComment = {
        ...simpleAST,
        comments: [{
          type: 'Block',
          value: 'eslint-disable no-console',
          range: [26, 50],
          loc: {
            start: { line: 3, column: 0 },
            end: { line: 3, column: 24 }
          }
        }]
      };
      const sourceCode = new SourceCode(simpleText + '/* eslint-disable no-console */', astWithComment);
      
      const configNodes = sourceCode.getInlineConfigNodes();
      assert.strictEqual(configNodes.length, 1);
    });
  });
});
