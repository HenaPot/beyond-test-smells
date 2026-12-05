const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { describe, it, before, after } = require('mocha');
const eslint = require('eslint');
const { createSandbox } = require('sinon');

describe('eslint.ESLint.prototype.findConfigFile', () => {
  const sandbox = createSandbox();
  let ESLint;
  let instance;
  let tempDir;

  before(() => {
    ESLint = eslint.ESLint;
    instance = new ESLint();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('should return config path when config exists in cwd', async () => {
    // Create temp dir with config file
    tempDir = fs.realpathSync(fs.mkdtempSync('eslint-test-'));
    const configPath = path.join(tempDir, '.eslintrc.js');
    fs.writeFileSync(configPath, 'module.exports = {};');

    // Mock cwd to our temp dir
    sandbox.stub(instance.options, 'cwd').value(tempDir);

    const result = await instance.findConfigFile();
    assert.strictEqual(result, configPath);
  });

  it('should return parent config path when config exists in parent directory', async () => {
    // Create temp dir structure
    tempDir = fs.realpathSync(fs.mkdtempSync('eslint-test-'));
    const parentConfigPath = path.join(tempDir, '.eslintrc.json');
    fs.writeFileSync(parentConfigPath, '{}');
    
    const subDir = path.join(tempDir, 'subdir');
    fs.mkdirSync(subDir);

    // Mock cwd to subdir
    sandbox.stub(instance.options, 'cwd').value(subDir);

    const result = await instance.findConfigFile();
    assert.strictEqual(result, parentConfigPath);
  });

  it('should return undefined when no config exists', async () => {
    // Create empty temp dir
    tempDir = fs.realpathSync(fs.mkdtempSync('eslint-test-'));
    sandbox.stub(instance.options, 'cwd').value(tempDir);

    const result = await instance.findConfigFile();
    assert.strictEqual(result, undefined);
  });

  it('should use provided filePath instead of cwd when given', async () => {
    // Create temp dir structure
    tempDir = fs.realpathSync(fs.mkdtempSync('eslint-test-'));
    const filePath = path.join(tempDir, 'test.js');
    fs.writeFileSync(filePath, '');
    
    const configPath = path.join(tempDir, '.eslintrc.js');
    fs.writeFileSync(configPath, 'module.exports = {};');

    // Mock cwd to something else to verify it's not used
    sandbox.stub(instance.options, 'cwd').value('/some/other/path');

    const result = await instance.findConfigFile(filePath);
    assert.strictEqual(result, configPath);
  });

  it('should return undefined when config lookup fails', async () => {
    // Stub the internal configLoader to throw an error
    sandbox.stub(instance, 'configLoader').get(() => ({
      findConfigFileForPath: () => Promise.reject(new Error('Failed'))
    }));

    const result = await instance.findConfigFile();
    assert.strictEqual(result, undefined);
  });

  after(() => {
    // Clean up temp dirs if they exist
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
