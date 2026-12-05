const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const mkdir = require('mkdirp');
const sinon = require('sinon');

describe('createFileSync', () => {
  const testDir = path.join(__dirname, 'test-temp');
  const testFile = path.join(testDir, 'test-file.txt');
  const nonExistentDir = path.join(testDir, 'nonexistent');
  const fileInNonExistentDir = path.join(nonExistentDir, 'file.txt');
  const invalidParentPath = path.join(testDir, 'file', 'invalid-parent.txt');

  beforeEach(() => {
    // Clean up test directory before each test
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
    }
    fs.mkdirSync(testDir);
  });

  afterEach(() => {
    // Clean up after tests
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
    }
  });

  it('should create a new file if it does not exist', () => {
    fs_extra.createFileSync(testFile);
    assert.strictEqual(fs.existsSync(testFile), true);
    assert.ok(fs.statSync(testFile).isFile());
  });

  it('should not modify an existing file', () => {
    // Create initial file with content
    fs.writeFileSync(testFile, 'original content');
    const originalStats = fs.statSync(testFile);

    fs_extra.createFileSync(testFile);

    // Verify file wasn't modified
    assert.strictEqual(fs.readFileSync(testFile, 'utf8'), 'original content');
    const newStats = fs.statSync(testFile);
    assert.strictEqual(newStats.size, originalStats.size);
  });

  it('should create parent directories if they do not exist', () => {
    fs_extra.createFileSync(fileInNonExistentDir);
    assert.strictEqual(fs.existsSync(fileInNonExistentDir), true);
    assert.ok(fs.statSync(nonExistentDir).isDirectory());
  });

  it('should throw an error if parent path is not a directory', () => {
    // Create a file where a directory should be
    fs.writeFileSync(path.join(testDir, 'file'), '');

    assert.throws(
      () => fs_extra.createFileSync(invalidParentPath),
      {
        code: 'ENOTDIR'
      }
    );
  });

  it('should handle when parent directory creation fails', () => {
    // Stub mkdirsSync to throw an error
    const mkdirStub = sinon.stub(mkdir, 'mkdirsSync').throws(new Error('Mock error'));

    assert.throws(
      () => fs_extra.createFileSync(fileInNonExistentDir),
      {
        message: 'Mock error'
      }
    );

    mkdirStub.restore();
  });

  it('should handle file creation in root directory', () => {
    const rootFile = path.join(path.parse(testDir).root, 'temp-root-file.txt');
    try {
      fs_extra.createFileSync(rootFile);
      assert.strictEqual(fs.existsSync(rootFile), true);
    } finally {
      // Clean up
      if (fs.existsSync(rootFile)) {
        fs.unlinkSync(rootFile);
      }
    }
  });
});
