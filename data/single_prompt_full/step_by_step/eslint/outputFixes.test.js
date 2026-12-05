const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const eslint = require('eslint');

describe('ESLint.outputFixes', function() {
  let fsWriteFileStub;
  let RetrierStub;
  let retrierInstance;

  beforeEach(function() {
    // Mock Retrier and its instance
    retrierInstance = {
      retry: sinon.stub().resolves()
    };
    RetrierStub = sinon.stub(eslint, 'Retrier').returns(retrierInstance);

    // Mock fs.writeFile
    fsWriteFileStub = sinon.stub(require('fs').promises, 'writeFile').resolves();
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should throw if results is not an array', async function() {
    const testCases = [null, undefined, 'string', 123, {}];
    
    for (const testCase of testCases) {
      await assert.rejects(
        async () => eslint.ESLint.prototype.outputFixes(testCase),
        { message: "'results' must be an array" }
      );
    }
  });

  it('should throw if results contains non-object elements', async function() {
    await assert.rejects(
      async () => eslint.ESLint.prototype.outputFixes([null, 'string', 123]),
      { message: "'results' must include only objects" }
    );
  });

  it('should not write files for results without output or absolute path', async function() {
    const results = [
      { filePath: 'relative/path', output: 'fix' },
      { filePath: path.resolve('absolute/path') }, // no output
      { filePath: path.resolve('absolute/path'), output: 123 } // non-string output
    ];

    await eslint.ESLint.prototype.outputFixes(results);
    assert.strictEqual(fsWriteFileStub.callCount, 0);
  });

  it('should write files for valid results', async function() {
    const filePath = path.resolve('test.js');
    const output = 'fixed content';
    const results = [{ filePath, output }];

    await eslint.ESLint.prototype.outputFixes(results);
    
    assert.strictEqual(fsWriteFileStub.callCount, 1);
    assert.deepStrictEqual(fsWriteFileStub.firstCall.args, [filePath, output]);
    assert.strictEqual(retrierInstance.retry.callCount, 1);
  });

  it('should retry for ENFILE/EMFILE errors', async function() {
    const filePath = path.resolve('test.js');
    const output = 'fixed content';
    const results = [{ filePath, output }];

    // First call fails with retryable error, second succeeds
    const error = new Error('Too many files');
    error.code = 'ENFILE';
    fsWriteFileStub.onFirstCall().rejects(error);
    fsWriteFileStub.onSecondCall().resolves();

    await eslint.ESLint.prototype.outputFixes(results);
    
    assert.strictEqual(retrierInstance.retry.callCount, 1);
    assert.strictEqual(fsWriteFileStub.callCount, 2);
  });

  it('should not retry for non-retryable errors', async function() {
    const filePath = path.resolve('test.js');
    const output = 'fixed content';
    const results = [{ filePath, output }];

    fsWriteFileStub.rejects(new Error('Permission denied'));
    
    await assert.rejects(
      async () => eslint.ESLint.prototype.outputFixes(results),
      { message: 'Permission denied' }
    );
    
    assert.strictEqual(retrierInstance.retry.callCount, 1);
  });

  it('should handle empty array', async function() {
    await assert.doesNotReject(
      async () => eslint.ESLint.prototype.outputFixes([])
    );
    assert.strictEqual(fsWriteFileStub.callCount, 0);
  });
});
