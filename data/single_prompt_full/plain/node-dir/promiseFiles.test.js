const assert = require('assert');
const node_dir = require('node-dir');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);
const rmdir = promisify(fs.rm);

describe('node_dir.promiseFiles', function() {
  let testDir;
  
  before(async function() {
    // Create a temporary test directory with files and subdirectories
    testDir = path.join(__dirname, 'test-temp-dir');
    await mkdir(testDir);
    
    await Promise.all([
      writeFile(path.join(testDir, 'file1.txt'), 'test content'),
      writeFile(path.join(testDir, 'file2.js'), 'test content'),
      mkdir(path.join(testDir, 'subdir')),
      writeFile(path.join(testDir, 'subdir', 'file3.txt'), 'test content')
    ]);
  });
  
  after(async function() {
    // Clean up the test directory
    await rmdir(testDir, { recursive: true });
  });
  
  it('should resolve with file list when no type specified', async function() {
    const files = await node_dir.promiseFiles(testDir);
    assert(Array.isArray(files), 'Should return an array');
    assert(files.length >= 3, 'Should contain all test files');
    assert(files.some(f => f.endsWith('file1.txt')), 'Should contain file1.txt');
  });
  
  it('should filter files by type when specified', async function() {
    const txtFiles = await node_dir.promiseFiles(testDir, '.txt');
    assert(Array.isArray(txtFiles), 'Should return an array');
    assert(txtFiles.length >= 2, 'Should contain txt files');
    txtFiles.forEach(file => {
      assert(file.endsWith('.txt'), `File ${file} should be a .txt file`);
    });
  });
  
  it('should reject when directory does not exist', async function() {
    const nonExistentDir = path.join(__dirname, 'nonexistent-dir');
    try {
      await node_dir.promiseFiles(nonExistentDir);
      assert.fail('Should have rejected for non-existent directory');
    } catch (err) {
      assert(err, 'Should reject with an error');
    }
  });
  
  it('should respect options parameter', async function() {
    const filesWithOptions = await node_dir.promiseFiles(testDir, null, {
      recursive: false
    });
    assert(Array.isArray(filesWithOptions), 'Should return an array');
    // With recursive: false, it shouldn't include subdirectory files
    assert(!filesWithOptions.some(f => f.includes('subdir')), 
      'Should not include files from subdirectories when recursive is false');
  });
  
  it('should return empty array for empty directory', async function() {
    const emptyDir = path.join(testDir, 'empty-subdir');
    await mkdir(emptyDir);
    
    const files = await node_dir.promiseFiles(emptyDir);
    assert(Array.isArray(files), 'Should return an array');
    assert.strictEqual(files.length, 0, 'Should return empty array for empty directory');
  });
});
