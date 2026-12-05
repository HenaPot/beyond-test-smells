const assert = require('assert');
const fs_extra = require('fs-extra');
const path = require('path');
const { promises: fs } = require('fs');

describe('fs_extra.outputJson', function() {
  const testDir = path.join(__dirname, 'test-output');
  const testFile = path.join(testDir, 'test.json');
  const testData = { key: 'value', nested: { array: [1, 2, 3] } };

  beforeEach(async function() {
    await fs_extra.ensureDir(testDir);
  });

  afterEach(async function() {
    await fs_extra.remove(testDir);
  });

  it('should write JSON to file (callback style)', function(done) {
    fs_extra.outputJson(testFile, testData, (err) => {
      assert.ifError(err);
      fs_extra.readJson(testFile, (err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, testData);
        done();
      });
    });
  });

  it('should write JSON to file (promise style)', async function() {
    await fs_extra.outputJson(testFile, testData);
    const data = await fs_extra.readJson(testFile);
    assert.deepStrictEqual(data, testData);
  });

  it('should create parent directories if they don\'t exist', async function() {
    const deepPath = path.join(testDir, 'deep', 'dir', 'file.json');
    await fs_extra.outputJson(deepPath, testData);
    const data = await fs_extra.readJson(deepPath);
    assert.deepStrictEqual(data, testData);
  });

  it('should handle errors in callback', function(done) {
    // Attempt to write to a directory (should fail)
    fs_extra.outputJson(testDir, testData, (err) => {
      assert(err);
      assert.strictEqual(err.code, 'EISDIR');
      done();
    });
  });

  it('should reject promise on error', async function() {
    try {
      // Attempt to write to a directory (should fail)
      await fs_extra.outputJson(testDir, testData);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.code, 'EISDIR');
    }
  });

  it('should accept options parameter', async function() {
    const spaces = 4;
    await fs_extra.outputJson(testFile, testData, { spaces });
    const content = await fs.readFile(testFile, 'utf8');
    const lines = content.split('\n');
    assert.strictEqual(lines[1].match(/^\s{4}"/) !== null, true);
  });
});
