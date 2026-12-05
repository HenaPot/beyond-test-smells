const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;
const path = require('path');

describe('eslint.Linter', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  describe('constructor', () => {
    it('should initialize with default config', () => {
      assert.ok(linter);
      assert.strictEqual(linter.version, require('eslint/package.json').version);
    });

    it('should accept custom cwd', () => {
      const customCwd = '/custom/path';
      const l = new Linter({ cwd: customCwd });
      // Can't directly access internal slots, but we can verify behavior
    });

    it('should validate flags', () => {
      // Test active flag
      assert.doesNotThrow(() => new Linter({ flags: ['exampleFlag'] }));
      
      // Test unknown flag
      assert.throws(
        () => new Linter({ flags: ['unknownFlag'] }),
        /Unknown flag 'unknownFlag'/
      );
    });
  });

  describe('verify()', () => {
    it('should lint simple valid code', () => {
      const code = 'var foo = 1;';
      const messages = linter.verify(code, {
        rules: {
          'no-unused-vars': 'error'
        }
      });
      assert.strictEqual(messages.length, 1);
      assert.strictEqual(messages[0].ruleId, 'no-unused-vars');
    });

    it('should handle syntax errors', () => {
      const code = 'var foo = ;';
      const messages = linter.verify(code, {});
      assert.strictEqual(messages.length, 1);
      assert.strictEqual(messages[0].fatal, true);
    });

    it('should work with flat config', () => {
      const l = new Linter({ configType: 'flat' });
      const code = 'var foo = 1;';
      const messages = l.verify(code, {
        rules: {
          'no-unused-vars': { error: true }
        }
      });
      assert.ok(messages.length >= 1);
    });
  });

  describe('verifyAndFix()', () => {
    it('should fix fixable errors', () => {
      const code = 'var foo = 1;';
      const result = linter.verifyAndFix(code, {
        rules: {
          'no-var': 'error'
        }
      });
      assert.ok(result.fixed);
      assert.ok(result.output.includes('let foo = 1;'));
    });

    it('should detect circular fixes', () => {
      // This would require a more complex test case where fixes create circular patterns
      // Mock/stub would be better here to simulate the behavior
    });
  });

  describe('rule management', () => {
    it('should allow defining new rules', () => {
      const rule = {
        create: () => ({})
      };
      assert.doesNotThrow(() => linter.defineRule('custom-rule', rule));
    });

    it('should throw for invalid rules', () => {
      assert.throws(
        () => linter.defineRule('invalid-rule', {}),
        /Rule must have create function/
      );
    });
  });

  describe('parser management', () => {
    it('should allow defining parsers', () => {
      const parser = {
        parse: () => ({})
      };
      assert.doesNotThrow(() => linter.defineParser('custom-parser', parser));
    });
  });

  describe('getters', () => {
    it('should get source code after linting', () => {
      const code = 'var foo = 1;';
      linter.verify(code, {});
      assert.ok(linter.getSourceCode());
    });

    it('should get version statically', () => {
      assert.strictEqual(Linter.version, require('eslint/package.json').version);
    });

    it('should check flags', () => {
      const l = new Linter({ flags: ['exampleFlag'] });
      assert.ok(l.hasFlag('exampleFlag'));
      assert.ok(!l.hasFlag('nonexistentFlag'));
    });
  });

  describe('error handling', () => {
    it('should handle invalid parser', () => {
      const code = 'var foo = 1;';
      const messages = linter.verify(code, {
        parser: 'nonexistent-parser'
      });
      assert.strictEqual(messages[0].fatal, true);
      assert.ok(messages[0].message.includes('not found'));
    });
  });
});
