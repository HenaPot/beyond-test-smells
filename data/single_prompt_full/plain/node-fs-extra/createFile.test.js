const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const path = require('path');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.createFile', () => {
  const testDir = path.join(__dirname, 'test-temp');
  const testFilePath = path.join(testDir, 'testfile.txt');

  beforeEach(() => {
    // Create test directory before each test
    fs.mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    // Clean up test directory after each test
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should create a file when called with a path string', async () => {
    await fs_extra.createFile(testFilePath);
    assert.ok(fs.existsSync(testFilePath), 'File should exist');
  });

  it('should work with callback style', (done) => {
    fs_extra.createFile(testFilePath, (err) => {
      assert.ifError(err);
      assert.ok(fs.existsSync(testFilePath), 'File should exist');
      done();
    });
  });

  it('should create intermediate directories if they dont exist', async () => {
    const nestedPath = path.join(testDir, 'nested', 'dir', 'testfile.txt');
    await fs_extra.createFile(nestedPath);
    assert.ok(fs.existsSync(nestedPath), 'File should exist');
  });

  it('should reject if path is not provided', async () => {
    try {
      await fs_extra.createFile();
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.ok(err instanceof Error, 'Should throw an error');
    }
  });

  it('should not error if file already exists', async () => {
    // Create file first
    fs.writeFileSync(testFilePath, 'test content');
    
    // Try to create again
    await fs_extra.createFile(testFilePath);
    assert.ok(fs.existsSync(testFilePath), 'File should still exist');
  });

  it('should resolve with undefined when successful', async () => {
    const result = await fs_extra.createFile(testFilePath);
    assert.strictEqual(result, undefined, 'Should resolve with undefined');
  });
});
