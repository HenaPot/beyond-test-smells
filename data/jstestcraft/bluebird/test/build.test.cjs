const assert = require('assert');
const path = require('path');
const fs = require('fs/promises');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');
const { build } = require('/UT/dataset/bluebird/tools/build');

// Mock dependencies
const utils = {
  getLicense: sinon.stub(),
  checkAscii: sinon.stub(),
  parseDeps: sinon.stub(),
};

const dirs = {
  release: 'releaseDir',
  debug: 'debugDir',
  browser: 'browserDir',
  browserTmp: 'browserTmpDir',
};

const jobRunner = {
  run: sinon.stub(),
};

const astPasses = {
  removeComments: sinon.stub(),
};

const optionalModuleRequireMap = {};

// Mock helper functions
const getSourcePaths = sinon.stub();
const ensureDirectory = sinon.stub();
const getOptionalRequireCode = sinon.stub();
const buildRelease = sinon.stub();
const buildDebug = sinon.stub();
const buildBrowser = sinon.stub();

describe('build', function () {
  let fsReadFileAsyncStub;
  let npmPackageMock;

  beforeEach(function () {
    npmPackageMock = {
      get: sinon.stub(),
    };

    fsReadFileAsyncStub = sinon.stub(fs, 'readFile').resolves(JSON.stringify({ version: '1.0.0' }));
    getSourcePaths.returns(['file1.js', 'file2.js']);
    ensureDirectory.returns('someDir');
    utils.getLicense.resolves('license');
    jobRunner.run.callsFake((task) => task());
    astPasses.removeComments.callsFake((source) => source);

    npmPackageMock.get.withArgs('version').returns(Promise.resolve('1.0.0'));
  });

  afterEach(function () {
    sinon.restore();
  });

  it('should handle default options and successfully build without errors', async function () {
    const options = {};
    const results = await build(options);

    assert(fsReadFileAsyncStub.calledOnceWithExactly('./package.json'));
    assert.strictEqual(typeof results, 'object');
  });

  it('should handle clean option correctly', async function () {
    const options = { clean: false };
    await build(options);

    assert.strictEqual(ensureDirectory.calledWith(sinon.match.any, sinon.match.any, false), true);
  });

  it('should process all source files', async function () {
    const options = {};
    await build(options);

    assert.strictEqual(jobRunner.run.callCount, 2); // Assuming 2 source files in mock
  });

  it('should build release, debug, and browser if options are set', async function () {
    const options = { release: true, debug: true, browser: true };
    await build(options);

    assert(buildRelease.calledOnce);
    assert(buildDebug.calledOnce);
    assert(buildBrowser.calledOnce);
  });

  it('should throw an error if package.json reading fails', async function () {
    fsReadFileAsyncStub.rejects(new Error('File not found'));

    await assert.rejects(build({}), {
      message: 'File not found',
    });
  });

  it('should replace __VERSION__ in source code', async function () {
    jobRunner.run.callsFake(async (task) => {
      const sourcePromise = Promise.resolve('const version = "__VERSION__";');
      sinon.stub(fs, 'readFile').resolves(sourcePromise);
      const result = await task();
      assert.strictEqual(result.source.includes('const version = "1.0.0";'), true);
    });

    await build({});
  });

  it('should correctly handle optionalModuleRequireMap', async function () {
    optionalModuleRequireMap['file1.js'] = true;
    utils.parseDeps.returns(['dep1', 'dep2']);

    await build({});

    assert(utils.parseDeps.calledOnce);
  });

  it('should handle IOException while reading source files', async function () {
    sinon.stub(fs, 'readFile').returns(Promise.reject(new Error('IO Error')));

    await assert.rejects(build({}), {
      message: 'IO Error',
    });
  });

  it('should handle empty source paths gracefully', async function () {
    getSourcePaths.returns([]);
    const result = await build({});

    assert.deepStrictEqual(result, [undefined, undefined, undefined]); // Assuming no build steps are executed
  });

  it('should invoke error handling in jobRunner.run when job fails', async function () {
    jobRunner.run.rejects(new Error('Job failed'));

    await assert.rejects(build({}), {
      message: 'Job failed',
    });
  });
});