const fs_extra = require('fs-extra');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

describe('fs_extra.removeSync', function() {
  const testDir = path.join(__dirname, 'test-remove');
  const testFile = path.join(testDir, 'test.txt');
  const nonExistentPath = path.join(__dirname, 'non-existent-path');

  beforeEach(function() {
    // Create test directory and file before each test
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(testFile, 'test content');
  });

  afterEach(function() {
    // Clean up after tests (in case any tests fail to clean up)
    try {
      fs.rmSync(testDir, { recursive: true, force: true });
    } catch (err) {
      // Ignore errors if directory doesn't exist
    }
  });

  it('should remove a file', function() {
    // Verify file exists before removal
    assert.ok(fs.existsSync(testFile), 'Test file should exist before removal');
    
    fs_extra.removeSync(testFile);
    
    // Verify file no longer exists
    assert.ok(!fs.existsSync(testFile), 'Test file should be removed');
  });

  it('should remove a directory and its contents', function() {
    // Verify directory exists before removal
    assert.ok(fs.existsSync(testDir), 'Test directory should exist before removal');
    
    fs_extra.removeSync(testDir);
    
    // Verify directory no longer exists
    assert.ok(!fs.existsSync(testDir), 'Test directory should be removed');
  });

  it('should not throw when removing non-existent path', function() {
    // Verify path doesn't exist
    assert.ok(!fs.existsSync(nonExistentPath), 'Path should not exist');
    
    // Should not throw error
    assert.doesNotThrow(() => fs_extra.removeSync(nonExistentPath));
  });

  it('should successfully remove path when parent directory does not exist', function() {
    const nestedPath = path.join(nonExistentPath, 'nested-file.txt');
    
    // Should not throw error
    assert.doesNotThrow(() => fs_extra.removeSync(nestedPath));
  });
});
