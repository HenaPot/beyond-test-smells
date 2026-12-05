const assert = require('assert');
const { describe, it } = require('mocha');
const path = require('path');
const eslint = require('eslint');

describe('ESLint', () => {
  describe('constructor', () => {
    it('should initialize with default options', () => {
      const instance = new eslint.ESLint();
      assert.strictEqual(typeof instance, 'object');
    });

    it('should initialize with custom options', () => {
      const instance = new eslint.ESLint({
        cwd: process.cwd(),
        fix: true,
        ignore: false
      });
      assert.strictEqual(typeof instance, 'object');
    });
  });

  describe('static properties', () => {
    it('should have version property', () => {
      assert.strictEqual(typeof eslint.ESLint.version, 'string');
    });

    it('should have defaultConfig property', () => {
      assert.strictEqual(typeof eslint.ESLint.defaultConfig, 'object');
    });

    it('should have configType property', () => {
      assert.strictEqual(eslint.ESLint.configType, 'flat');
    });
  });

  describe('static methods', () => {
    describe('outputFixes', () => {
      it('should throw error when results is not an array', async () => {
        await assert.rejects(
          async () => eslint.ESLint.outputFixes({}),
          Error,
          "'results' must be an array"
        );
      });
    });

    describe('getErrorResults', () => {
      it('should return filtered results with only errors', () => {
        const mockResults = [
          { messages: [{ severity: 1 }, { severity: 2 }], suppressedMessages: [] },
          { messages: [{ severity: 2 }], suppressedMessages: [] }
        ];
        const filtered = eslint.ESLint.getErrorResults(mockResults);
        assert.strictEqual(filtered.length, 1);
        assert.strictEqual(filtered[0].messages.length, 1);
      });
    });
  });

  describe('instance methods', () => {
    let instance;

    beforeEach(() => {
      instance = new eslint.ESLint({ cwd: process.cwd() });
    });

    describe('lintFiles', () => {
      it('should return empty array for empty patterns', async () => {
        const results = await instance.lintFiles([]);
        assert(Array.isArray(results));
        assert.strictEqual(results.length, 0);
      });

      it('should lint valid JavaScript file', async () => {
        const testFile = path.join(__dirname, 'fixtures', 'valid.js');
        const results = await instance.lintFiles([testFile]);
        assert(Array.isArray(results));
      });
    });

    describe('lintText', () => {
      it('should lint valid JavaScript code', async () => {
        const results = await instance.lintText('const x = 1;');
        assert(Array.isArray(results));
      });

      it('should throw error when code is not a string', async () => {
        await assert.rejects(
          async () => instance.lintText(123),
          Error,
          "'code' must be a string"
        );
      });
    });

    describe('loadFormatter', () => {
      it('should load stylish formatter by default', async () => {
        const formatter = await instance.loadFormatter();
        assert.strictEqual(typeof formatter.format, 'function');
      });

      it('should throw error for invalid formatter name', async () => {
        await assert.rejects(
          async () => instance.loadFormatter(123),
          Error,
          "'name' must be a string"
        );
      });
    });

    describe('calculateConfigForFile', () => {
      it('should return config for existing file', async () => {
        const config = await instance.calculateConfigForFile(__filename);
        assert.strictEqual(typeof config, 'object');
      });

      it('should throw error for invalid file path', async () => {
        await assert.rejects(
          async () => instance.calculateConfigForFile(''),
          Error,
          "'filePath' must be a non-empty string"
        );
      });
    });

    describe('hasFlag', () => {
      it('should check if flag exists', () => {
        // This test depends on actual ESLint implementation
        const result = instance.hasFlag('v10_config_lookup_from_file');
        assert.strictEqual(typeof result, 'boolean');
      });
    });
  });
});
