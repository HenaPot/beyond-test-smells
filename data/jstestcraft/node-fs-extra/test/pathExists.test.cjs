const assert = require('assert');
const fs = require('fs').promises;
const pathExists = require('/UT/dataset/node-fs-extra/lib/path-exists/index.js');

describe('pathExists', function () {

  it('should return true if the path exists', async function () {
    // Setup: Create a temporary file
    const filePath = './tempfile.txt';
    await fs.writeFile(filePath, 'temporary file content');

    // Test
    const result = await pathExists(filePath);
    assert.strictEqual(result, true);

    // Teardown: Remove the temporary file
    await fs.unlink(filePath);
  });

  it('should return false if the path does not exist', async function () {
    const filePath = './nonexistentfile.txt';

    const result = await pathExists(filePath);
    assert.strictEqual(result, false);
  });

  it('should throw TypeError when path is not a string', async function () {
    // Use a number as an invalid path
    const invalidPath = 12345;

    try {
      await pathExists(invalidPath);
      assert.fail('Expected error not thrown');
    } catch (error) {
      assert.strictEqual(error instanceof TypeError, true);
    }
  });

  it('should handle empty string as path', async function () {
    const result = await pathExists('');
    assert.strictEqual(result, false);
  });

  it('should handle null as path', async function () {
    const result = await pathExists(null);
    assert.strictEqual(result, false);
  });

  it('should handle undefined as path', async function () {
    const result = await pathExists(undefined);
    assert.strictEqual(result, false);
  });

  it('should return false for a directory path that does not exist', async function () {
    const dirPath = './nonexistentdir';

    const result = await pathExists(dirPath);
    assert.strictEqual(result, false);
  });

  it('should return true for an existing directory path', async function () {
    // Setup: Create a temporary directory
    const dirPath = './tempdir';
    await fs.mkdir(dirPath);

    // Test
    const result = await pathExists(dirPath);
    assert.strictEqual(result, true);

    // Teardown: Remove the temporary directory
    await fs.rmdir(dirPath);
  });

  it('should handle path traversal attempts', async function () {
    const pathTraversal = '../../etc/passwd';

    const result = await pathExists(pathTraversal);
    assert.strictEqual(result, false);
  });
});