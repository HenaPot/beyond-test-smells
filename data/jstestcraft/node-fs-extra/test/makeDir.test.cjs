const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');
const sinon = require('sinon');
const { makeDir } = require('/UT/dataset/node-fs-extra/lib/mkdirs/make-dir.js');

// Mocking external dependencies
function checkPath(dir) {
  if (typeof dir !== 'string' || dir.trim() === '') {
    throw new TypeError('Invalid directory path');
  }
}

function getMode(options) {
  return options && options.mode ? options.mode : 0o777;
}

// Mock the functions
module.exports.checkPath = checkPath;
module.exports.getMode = getMode;

describe('makeDir', () => {

  let mkdirStub;

  beforeEach(() => {
    mkdirStub = sinon.stub(fs, 'mkdir').resolves();
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should create a directory with default mode', async () => {
    const dir = '/tmp/test-dir';
    await makeDir(dir, {});

    assert(mkdirStub.calledOnce, 'mkdir should be called once');
    assert.strictEqual(mkdirStub.firstCall.args[0], dir);
    assert.deepStrictEqual(mkdirStub.firstCall.args[1], { mode: 0o777, recursive: true });
  });

  it('should create a directory with specified mode', async () => {
    const dir = '/tmp/test-dir';
    const mode = 0o755;
    await makeDir(dir, { mode });

    assert(mkdirStub.calledOnce, 'mkdir should be called once');
    assert.strictEqual(mkdirStub.firstCall.args[0], dir);
    assert.deepStrictEqual(mkdirStub.firstCall.args[1], { mode, recursive: true });
  });

  it('should throw TypeError for invalid directory path', async () => {
    await assert.rejects(() => makeDir(null, {}), {
      name: 'TypeError',
      message: 'Invalid directory path'
    });
    await assert.rejects(() => makeDir('', {}), {
      name: 'TypeError',
      message: 'Invalid directory path'
    });
  });

  it('should handle fs.mkdir rejection', async () => {
    const dir = '/tmp/test-dir';
    mkdirStub.rejects(new Error('Permission denied'));

    await assert.rejects(() => makeDir(dir, {}), {
      message: 'Permission denied'
    });
  });

  it('should use default mode when options is undefined', async () => {
    const dir = '/tmp/test-dir';
    await makeDir(dir);

    assert(mkdirStub.calledOnce, 'mkdir should be called once');
    assert.strictEqual(mkdirStub.firstCall.args[0], dir);
    assert.deepStrictEqual(mkdirStub.firstCall.args[1], { mode: 0o777, recursive: true });
  });

  it('should create directory with edge case mode 0', async () => {
    const dir = '/tmp/test-dir';
    const mode = 0;
    await makeDir(dir, { mode });

    assert(mkdirStub.calledOnce, 'mkdir should be called once');
    assert.strictEqual(mkdirStub.firstCall.args[0], dir);
    assert.deepStrictEqual(mkdirStub.firstCall.args[1], { mode, recursive: true });
  });

  it('should throw on invalid mode type', async () => {
    const dir = '/tmp/test-dir';
    await assert.rejects(() => makeDir(dir, { mode: 'invalid' }), {
      name: 'TypeError',
      message: /Invalid mode/
    });
  });

  it('should handle path traversal by creating correct path', async () => {
    const dir = path.join('/tmp', '../../etc/passwd');
    await makeDir(dir, {});

    assert(mkdirStub.calledOnce, 'mkdir should be called once');
    assert.strictEqual(mkdirStub.firstCall.args[0], dir);
    assert.deepStrictEqual(mkdirStub.firstCall.args[1], { mode: 0o777, recursive: true });
  });

  // Add more tests for exhaustive edge cases and security scenarios if applicable.
});