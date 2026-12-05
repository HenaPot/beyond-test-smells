const assert = require('assert');
const sinon = require('sinon');
const path = require('path');
const eslint = require('eslint');

describe('ESLint.prototype.calculateConfigForFile', () => {
  let ESLint;
  let instance;
  let configLoaderMock;
  let privateMembers;

  beforeEach(() => {
    ESLint = eslint.ESLint;
    privateMembers = new WeakMap();
    configLoaderMock = {
      loadConfigArrayForFile: sinon.stub().resolves({
        getConfig: sinon.stub().returns({ rules: {} })
      })
    };

    instance = new ESLint();
    privateMembers.set(instance, {
      options: { cwd: '/test/cwd' },
      configLoader: configLoaderMock
    });

    // Mock private member access
    sinon.stub(instance, 'configLoader').get(() => configLoaderMock);
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should return config for valid file path', async () => {
    const result = await instance.calculateConfigForFile('test.js');
    assert.deepStrictEqual(result, { rules: {} });
    assert(configLoaderMock.loadConfigArrayForFile.calledWith('/test/cwd/test.js'));
  });

  it('should throw for empty string', async () => {
    await assert.rejects(
      () => instance.calculateConfigForFile(''),
      { message: "'filePath' must be a non-empty string" }
    );
  });

  it('should throw for non-string input', async () => {
    await assert.rejects(
      () => instance.calculateConfigForFile(123),
      { message: "'filePath' must be a non-empty string" }
    );
  });

  it('should throw for undefined input', async () => {
    await assert.rejects(
      () => instance.calculateConfigForFile(undefined),
      { message: "'filePath' must be a non-empty string" }
    );
  });

  it('should throw when config is missing', async () => {
    configLoaderMock.loadConfigArrayForFile.resolves(null);
    await assert.rejects(
      () => instance.calculateConfigForFile('missing.js'),
      {
        message: 'Could not find config file.',
        messageTemplate: 'config-file-missing'
      }
    );
  });

  it('should resolve relative paths correctly', async () => {
    await instance.calculateConfigForFile('./subdir/file.js');
    assert(configLoaderMock.loadConfigArrayForFile.calledWith('/test/cwd/subdir/file.js'));
  });

  it('should handle absolute paths correctly', async () => {
    await instance.calculateConfigForFile('/absolute/path/file.js');
    assert(configLoaderMock.loadConfigArrayForFile.calledWith('/absolute/path/file.js'));
  });
});
