// Import necessary modules
const assert = require('assert');
const path = require('path');
const { promisify } = require('util');
const fs = require('fs');
const sinon = require('sinon');

// Import the function to be tested
const copy = require('/UT/dataset/node-fs-extra/lib/copy/copy');

// Helper functions and variables
const stat = {
  checkPaths: async (src, dest, method, opts) => ({ srcStat: {}, destStat: null }),
  checkParentPaths: async (src, srcStat, dest, method) => {}
};
const runFilter = async (src, dest, opts) => true;
const pathExists = async (p) => false;
const mkdirs = async (dir) => {};
const getStatsAndPerformCopy = async (destStat, src, dest, opts) => {};

describe('copy', function() {
  let sandbox;

  beforeEach(function() {
    sandbox = sinon.createSandbox();
    sandbox.stub(stat, 'checkPaths').resolves({ srcStat: {}, destStat: null });
    sandbox.stub(stat, 'checkParentPaths').resolves();
    sandbox.stub(runFilter).resolves(true);
    sandbox.stub(path, 'dirname').callsFake(p => 'mocked/parent/dir');
    sandbox.stub(pathExists).resolves(false);
    sandbox.stub(mkdirs).resolves();
    sandbox.stub(getStatsAndPerformCopy).resolves();
  });

  afterEach(function() {
    sandbox.restore();
  });

  it('should correctly handle basic parameters', async function() {
    await assert.doesNotReject(copy('srcPath', 'destPath'));
    assert.strictEqual(mkdirs.calledOnce, true, 'mkdirs should be called once');
    assert.strictEqual(getStatsAndPerformCopy.calledOnce, true, 'getStatsAndPerformCopy should be called once');
  });

  it('should use overwrite option when provided', async function() {
    await assert.doesNotReject(copy('srcPath', 'destPath', { overwrite: false }));
    assert.strictEqual(mkdirs.calledOnce, true, 'mkdirs should be called once');
  });

  it('should use clobber option when overwrite is not provided', async function() {
    await assert.doesNotReject(copy('srcPath', 'destPath', { clobber: false }));
    assert.strictEqual(mkdirs.calledOnce, true, 'mkdirs should be called once');
  });

  it('should issue a warning in 32-bit node with preserveTimestamps', async function() {
    const processArchStub = sandbox.stub(process, 'arch').value('ia32');
    const emitWarningStub = sandbox.stub(process, 'emitWarning');

    await copy('srcPath', 'destPath', { preserveTimestamps: true });

    assert.strictEqual(emitWarningStub.calledOnce, true, 'emitWarning should be called once');
    processArchStub.restore();
  });

  it('should not include the file if runFilter returns false', async function() {
    runFilter.resolves(false);

    await assert.doesNotReject(copy('srcPath', 'destPath'));

    assert.strictEqual(getStatsAndPerformCopy.called, false, 'getStatsAndPerformCopy should not be called');
    assert.strictEqual(mkdirs.called, false, 'mkdirs should not be called');
  });

  it('should throw error if stat.checkPaths reject', async function() {
    stat.checkPaths.rejects(new Error('checkPaths failed'));

    await assert.rejects(copy('srcPath', 'destPath'), {
      message: 'checkPaths failed'
    });
  });

  it('should throw error if stat.checkParentPaths reject', async function() {
    stat.checkParentPaths.rejects(new Error('checkParentPaths failed'));

    await assert.rejects(copy('srcPath', 'destPath'), {
      message: 'checkParentPaths failed'
    });
  });

  it('should support function as opts parameter', async function() {
    const filterFunc = () => false;
    await assert.doesNotReject(copy('srcPath', 'destPath', filterFunc));
    assert.strictEqual(runFilter.args[0][2].filter, filterFunc);
  });

  it('should create directory if parent does not exist', async function() {
    await assert.doesNotReject(copy('srcPath', 'destPath'));
    assert.strictEqual(mkdirs.calledOnce, true, 'mkdirs should be called once');
  });

  it('should not create directory if parent exists', async function() {
    pathExists.resolves(true);
    await assert.doesNotReject(copy('srcPath', 'destPath'));
    assert.strictEqual(mkdirs.called, false, 'mkdirs should not be called');
  });
});