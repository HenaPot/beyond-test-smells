const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { promisify } = require('util');

describe('fs_extra.outputFile', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const testFile = path.join(testDir, 'output.txt');
  const testContent = 'Hello, World!';

  // Setup and teardown
  before(async function() {
    await fs_extra.remove(testDir);
    await fs_extra.ensureDir(testDir);
  });

  after(async function() {
    await fs_extra.remove(testDir);
  });

  it('should create a file with content (callback style)', function(done) {
    fs_extra.outputFile(testFile, testContent, (err) => {
      assert.ifError(err);
      
      fs.readFile(testFile, 'utf8', (err, content) => {
        assert.ifError(err);
        assert.strictEqual(content, testContent);
        done();
      });
    });
  });

  it('should create a file with content (promise style)', async function() {
    await fs_extra.outputFile(testFile, testContent);
    
    const content = await fs.promises.readFile(testFile, 'utf8');
    assert.strictEqual(content, testContent);
  });

  it('should create directories if they don\'t exist', async function() {
    const nestedFile = path.join(testDir, 'nested', 'dir', 'file.txt');
    await fs_extra.outputFile(nestedFile, testContent);
    
    const content = await fs.promises.readFile(nestedFile, 'utf8');
    assert.strictEqual(content, testContent);
  });

  it('should overwrite existing file', async function() {
    const newContent = 'New content';
    await fs_extra.outputFile(testFile, newContent);
    
    const content = await fs.promises.readFile(testFile, 'utf8');
    assert.strictEqual(content, newContent);
  });

  it('should handle errors when invalid path is provided (callback)', function(done) {
    const invalidPath = '/invalid/path/file.txt';
    fs_extra.outputFile(invalidPath, testContent, (err) => {
      assert(err);
      assert(err.code === 'ENOENT' || err.code === 'EACCES');
      done();
    });
  });

  it('should handle errors when invalid path is provided (promise)', async function() {
    const invalidPath = '/invalid/path/file.txt';
    
    try {
      await fs_extra.outputFile(invalidPath, testContent);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert(err.code === 'ENOENT' || err.code === 'EACCES');
    }
  });
});
