const assert = require('assert');
const { ESLint } = require('eslint');
const path = require('path');
const fs = require('fs/promises');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');

describe('ESLint', () => {
  describe('constructor', () => {
    it('should initialize with default options', () => {
      const eslint = new ESLint();
      assert.ok(eslint);
    });

    it('should initialize with custom options', () => {
      const eslint = new ESLint({
        cwd: process.cwd(),
        fix: true,
        cache: true
      });
      assert.ok(eslint);
    });

    it('should throw for invalid options', () => {
      assert.throws(() => new ESLint({ fix: 'not boolean' }));
    });
  });

  describe('static outputFixes', () => {
    it('should write fixes to files', async () => {
      const testFile = path.join(__dirname, 'test-output.js');
      try {
        const results = [{
          filePath: testFile,
          output: 'console.log("fixed");'
        }];
        
        await ESLint.outputFixes(results);
        const content = await fs.readFile(testFile, 'utf8');
        assert.strictEqual(content, 'console.log("fixed");');
      } finally {
        await fs.unlink(testFile).catch(() => {});
      }
    });

    it('should throw for invalid results', async () => {
      await assert.rejects(
        ESLint.outputFixes([{ filePath: 'test.js' }]),
        /must include only objects/
      );
    });
  });

  describe('static getErrorResults', () => {
    it('should filter to only error results', () => {
      const results = [{
        messages: [{ severity: 2 }, { severity: 1 }],
        suppressedMessages: [],
        errorCount: 1,
        warningCount: 1
      }];
      
      const filtered = ESLint.getErrorResults(results);
      assert.strictEqual(filtered.length, 1);
      assert.strictEqual(filtered[0].errorCount, 1);
      assert.strictEqual(filtered[0].warningCount, 0);
    });
  });

  describe('lintFiles', () => {
    let eslint;
    beforeEach(() => {
      eslint = new ESLint({ useEslintrc: false });
    });

    it('should lint files matching patterns', async () => {
      const results = await eslint.lintFiles([__filename]);
      assert.ok(results.length > 0);
    });

    it('should handle empty patterns', async () => {
      const results = await eslint.lintFiles([]);
      assert.ok(Array.isArray(results));
    });

    it('should throw for invalid patterns', async () => {
      await assert.rejects(
        eslint.lintFiles([123]),
        /must be a non-empty string/
      );
    });
  });

  describe('lintText', () => {
    let eslint;
    beforeEach(() => {
      eslint = new ESLint({ useEslintrc: false });
    });

    it('should lint code text', async () => {
      const results = await eslint.lintText('const x = 1;');
      assert.ok(results.length > 0);
    });

    it('should throw for invalid code', async () => {
      await assert.rejects(
        eslint.lintText(123),
        /must be a string/
      );
    });

    it('should handle filePath option', async () => {
      const results = await eslint.lintText('const x = 1;', { filePath: 'test.js' });
      assert.ok(results.length > 0);
    });
  });

  describe('loadFormatter', () => {
    let eslint;
    beforeEach(() => {
      eslint = new ESLint();
    });

    it('should load default stylish formatter', async () => {
      const formatter = await eslint.loadFormatter();
      assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should load other builtin formatters', async () => {
      const formatter = await eslint.loadFormatter('compact');
      assert.strictEqual(typeof formatter.format, 'function');
    });

    it('should throw for invalid formatter name', async () => {
      await assert.rejects(
        eslint.loadFormatter(123),
        /must be a string/
      );
    });

    it('should throw for non-existent formatter', async () => {
      await assert.rejects(
        eslint.loadFormatter('nonexistent'),
        /There was a problem loading formatter/
      );
    });
  });

  describe('calculateConfigForFile', () => {
    let eslint;
    beforeEach(() => {
      eslint = new ESLint({ useEslintrc: false });
    });

    it('should calculate config for file', async () => {
      const config = await eslint.calculateConfigForFile(__filename);
      assert.ok(config);
      assert.ok(config.rules);
    });

    it('should throw for invalid file path', async () => {
      await assert.rejects(
        eslint.calculateConfigForFile(123),
        /must be a non-empty string/
      );
    });
  });

  describe('isPathIgnored', () => {
    let eslint;
    beforeEach(() => {
      eslint = new ESLint({ useEslintrc: false });
    });

    it('should check if path is ignored', async () => {
      const ignored = await eslint.isPathIgnored(__filename);
      assert.strictEqual(typeof ignored, 'boolean');
    });
  });

  describe('getRulesMetaForResults', () => {
    let eslint;
    beforeEach(async () => {
      eslint = new ESLint({ useEslintrc: false });
    });

    it('should get rule metadata for results', async () => {
      const results = await eslint.lintText('const x = 1;');
      const meta = eslint.getRulesMetaForResults(results);
      assert.ok(typeof meta === 'object');
    });

    it('should throw for invalid results', () => {
      assert.throws(
        () => eslint.getRulesMetaForResults([{ invalid: 'result' }]),
        /results object wasn't created from this ESLint instance/
      );
    });
  });
});
