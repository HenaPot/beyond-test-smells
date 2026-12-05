const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { describe, it, afterEach } = require('mocha');

describe('fs_extra.outputFileSync', () => {
  const testDir = path.join(__dirname, 'test-output');
  const testFilePath = path.join(testDir, 'subdir', 'testfile.txt');
  const testContent = 'Hello, World!';

  afterEach(() => {
    // Clean up test directory after each test
    try {
      fs.rmdirSync(testDir, { recursive: true });
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  });

  it('should create directories and write file when parent directories do not exist', () => {
    // Ensure test directory doesn't exist initially
    assert.throws(() => fs.statSync(testDir), { code: 'ENOENT' });

    fs_extra.outputFileSync(testFilePath, testContent);

    // Verify file was created with correct content
    assert.strictEqual(fs.readFileSync(testFilePath, 'utf8'), testContent);

    // Verify parent directory was created
    assert.doesNotThrow(() => fs.statSync(path.dirname(testFilePath)));
  });

  it('should write file when parent directories already exist', () => {
    // Create parent directories first
    fs.mkdirSync(path.dirname(testFilePath), { recursive: true });

    fs_extra.outputFileSync(testFilePath, testContent);

    // Verify file was created with correct content
    assert.strictEqual(fs.readFileSync(testFilePath, 'utf8'), testContent);
  });

  it('should overwrite existing file', () => {
    // Create initial file
    fs.mkdirSync(path.dirname(testFilePath), { recursive: true });
    fs.writeFileSync(testFilePath, 'Initial content');

    fs_extra.outputFileSync(testFilePath, testContent);

    // Verify file was overwritten with new content
    assert.strictEqual(fs.readFileSync(testFilePath, 'utf8'), testContent);
  });

  it('should handle additional arguments passed to writeFileSync', () => {
    const options = { encoding: 'utf16le' };
    const testContentBuffer = Buffer.from(testContent, 'utf16le');

    fs_extra.outputFileSync(testFilePath, testContent, options);

    // Verify file was written with correct encoding
    const fileContent = fs.readFileSync(testFilePath);
    assert.deepStrictEqual(fileContent, testContentBuffer);
  });
});
