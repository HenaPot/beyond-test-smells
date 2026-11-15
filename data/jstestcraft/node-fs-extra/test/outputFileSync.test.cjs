const assert = require('assert');
const path = require('path');
const fs = require('fs');
const mkdir = require('fs-extra');  // Assuming mkdirsSync is part of fs-extra

// Import the function to be tested
const outputFileSync = require('/UT/dataset/node-fs-extra/lib/output-file/index.js').outputFileSync;

describe('outputFileSync', function () {
  const testDir = '/tmp/test-output';
  const testFile = path.join(testDir, 'file.txt');

  beforeEach(function () {
    // Ensure the test environment is clean before each test
    if (fs.existsSync(testDir)) {
      fs.rmdirSync(testDir, { recursive: true });
    }
  });

  afterEach(function () {
    // Clean up after each test
    if (fs.existsSync(testDir)) {
      fs.rmdirSync(testDir, { recursive: true });
    }
  });

  it('should create a new file and directory if it does not exist', function () {
    const content = 'Hello, World!';
    assert.strictEqual(fs.existsSync(testFile), false);
    outputFileSync(testFile, content);
    assert.strictEqual(fs.existsSync(testFile), true);
    assert.strictEqual(fs.readFileSync(testFile, 'utf8'), content);
  });

  it('should overwrite an existing file', function () {
    const initialContent = 'Initial Content';
    const newContent = 'New Content';
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(testFile, initialContent);

    outputFileSync(testFile, newContent);
    assert.strictEqual(fs.readFileSync(testFile, 'utf8'), newContent);
  });

  it('should handle an error when directory creation fails', function () {
    // Simulate a permission error or other issue with directory creation
    const invalidDir = path.join('/root', 'some-protected-dir', 'file.txt');
    assert.throws(() => {
      outputFileSync(invalidDir, 'data');
    }, {
      name: 'Error',
      message: /EACCES|EPERM/
    });
  });

  it('should throw an error if file write fails', function () {
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(testFile, 'data');
    fs.chmodSync(testFile, 0o444); // Read-only

    assert.throws(() => {
      outputFileSync(testFile, 'new data');
    }, {
      name: 'Error',
      message: /EACCES|EPERM/
    });
  });

  it('should do nothing if the directory already exists', function () {
    fs.mkdirSync(testDir, { recursive: true });
    const statBefore = fs.statSync(testDir);

    outputFileSync(testFile, 'content');
    const statAfter = fs.statSync(testDir);

    assert.deepStrictEqual(statBefore, statAfter);
    assert.strictEqual(fs.existsSync(testFile), true);
  });

  it('should handle invalid inputs gracefully', function () {
    assert.throws(() => {
      outputFileSync(null, 'data');
    }, {
      name: 'TypeError'
    });

    assert.throws(() => {
      outputFileSync(undefined, 'data');
    }, {
      name: 'TypeError'
    });

    assert.throws(() => {
      outputFileSync(testFile);
    }, {
      name: 'TypeError'
    });
  });
});