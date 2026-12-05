const assert = require('assert');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');
const eslint = require('eslint');
const fs = require('fs').promises;

describe('ESLint.prototype.lintFiles', () => {
  let ESLint;
  let instance;
  let sandbox;

  beforeEach(() => {
    ESLint = new eslint.ESLint();
    instance = new ESLint();
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('pattern handling', () => {
    it('should throw for non-string/non-array patterns', async () => {
      await assert.rejects(
        () => instance.lintFiles({}),
        /must be a non-empty string or an array of non-empty strings/
      );
    });

    it('should throw for array with empty strings', async () => {
      await assert.rejects(
        () => instance.lintFiles(['']),
        /must be a non-empty string or an array of non-empty strings/
      );
    });

    it('should use cwd for empty string pattern', async () => {
      sandbox.stub(instance, 'lintText').resolves([]);
      const result = await instance.lintFiles('');
      assert.deepStrictEqual(result, []);
    });

    it('should use cwd for empty array pattern', async () => {
      sandbox.stub(instance, 'lintText').resolves([]);
      const result = await instance.lintFiles([]);
      assert.deepStrictEqual(result, []);
    });

    it('should return empty array when passOnNoPatterns=true and empty pattern', async () => {
      const customESLint = new eslint.ESLint({ passOnNoPatterns: true });
      const result = await customESLint.lintFiles('');
      assert.deepStrictEqual(result, []);
    });

    it('should accept string pattern', async () => {
      sandbox.stub(fs, 'readFile').resolves('const x = 1;');
      sandbox.stub(instance, 'lintText').resolves([{ filePath: 'test.js', messages: [] }]);
      const result = await instance.lintFiles('test.js');
      assert.strictEqual(result.length, 1);
    });

    it('should accept array pattern', async () => {
      sandbox.stub(fs, 'readFile').resolves('const x = 1;');
      sandbox.stub(instance, 'lintText').resolves([
        { filePath: 'test1.js', messages: [] },
        { filePath: 'test2.js', messages: [] }
      ]);
      const result = await instance.lintFiles(['test1.js', 'test2.js']);
      assert.strictEqual(result.length, 2);
    });
  });

  describe('cache behavior', () => {
    it('should delete cache file when cache is disabled', async () => {
      const unlinkStub = sandbox.stub(fs, 'unlink').resolves();
      const existsSyncStub = sandbox.stub(fs, 'existsSync').returns(true);
      
      const customESLint = new eslint.ESLint({ cache: false });
      sandbox.stub(customESLint, 'lintText').resolves([]);
      
      await customESLint.lintFiles('test.js');
      assert(unlinkStub.calledOnce);
      assert(existsSyncStub.calledOnce);
    });

    it('should use cached results when available', async () => {
      const customESLint = new eslint.ESLint({ cache: true });
      const mockCache = {
        getCachedLintResults: sandbox.stub().returns({
          filePath: 'cached.js',
          messages: []
        }),
        setCachedLintResults: sandbox.stub(),
        reconcile: sandbox.stub()
      };
      
      // Hack to access private members for testing
      const privateMembers = new WeakMap();
      privateMembers.set(customESLint, {
        lintResultCache: mockCache,
        options: { cache: true },
        linter: {},
        cacheFilePath: '/tmp/cache',
        configLoader: {
          loadConfigArrayForFile: sandbox.stub().resolves({
            getConfig: sandbox.stub().returns({}),
            getConfigStatus: sandbox.stub()
          })
        }
      });
      
      sandbox.stub(fs, 'readFile').resolves('const x = 1;');
      
      const result = await customESLint.lintFiles('cached.js');
      assert(mockCache.getCachedLintResults.calledOnce);
      assert.strictEqual(result.length, 1);
    });
  });

  describe('error handling', () => {
    it('should propagate file read errors', async () => {
      sandbox.stub(fs, 'readFile').rejects(new Error('Read error'));
      await assert.rejects(
        () => instance.lintFiles('error.js'),
        /Read error/
      );
    });

    it('should handle ignored files when warnIgnored is true', async () => {
      const customESLint = new eslint.ESLint({ warnIgnored: true });
      sandbox.stub(customESLint, 'loadConfigArrayForFile').resolves({
        getConfig: sandbox.stub().returns(null),
        getConfigStatus: sandbox.stub().returns('ignored')
      });
      
      const result = await customESLint.lintFiles('ignored.js');
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].messages[0].message, 'File ignored');
    });
  });
});
