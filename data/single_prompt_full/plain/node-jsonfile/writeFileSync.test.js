const assert = require('assert');
const path = require('path');
const fs = require('fs');
const jsonfile = require('jsonfile');
const os = require('os');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('jsonfile.writeFileSync', () => {
  let tempDir;
  let testFilePath;

  beforeEach(() => {
    // Create a temp directory for test files
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jsonfile-test-'));
    testFilePath = path.join(tempDir, 'test.json');
  });

  afterEach(() => {
    // Clean up temp directory
    try {
      fs.rmSync(tempDir, { recursive: true });
    } catch (err) {
      console.error('Failed to clean up temp directory:', err);
    }
  });

  it('should write JSON object to file', () => {
    const testObj = { name: 'Test', value: 42, nested: { foo: 'bar' } };
    jsonfile.writeFileSync(testFilePath, testObj);

    const fileContent = fs.readFileSync(testFilePath, 'utf8');
    const parsedContent = JSON.parse(fileContent);
    
    assert.deepStrictEqual(parsedContent, testObj);
  });

  it('should write with custom spaces when options.spaces is set', () => {
    const testObj = { a: 1, b: 2 };
    const spaces = 4;
    jsonfile.writeFileSync(testFilePath, testObj, { spaces });

    const fileContent = fs.readFileSync(testFilePath, 'utf8');
    
    // Check if the file is formatted with 4 spaces
    assert(fileContent.includes('    "a": 1'));
    assert(fileContent.includes('    "b": 2'));
  });

  it('should accept custom fs implementation', () => {
    const mockFs = {
      writeFileSync: (file, data, options) => {
        mockFs.lastFile = file;
        mockFs.lastData = data;
      }
    };

    const testObj = { test: 'custom fs' };
    jsonfile.writeFileSync(testFilePath, testObj, { fs: mockFs });

    assert.strictEqual(mockFs.lastFile, testFilePath);
    assert.strictEqual(mockFs.lastData, JSON.stringify(testObj));
  });

  it('should handle ENOENT error when directory does not exist', () => {
    const nonExistentPath = path.join(tempDir, 'nonexistent', 'file.json');
    const testObj = { error: 'test' };

    assert.throws(() => {
      jsonfile.writeFileSync(nonExistentPath, testObj);
    }, { code: 'ENOENT' });
  });

  it('should return the same value as fs.writeFileSync', () => {
    const testObj = { return: 'value' };
    const result = jsonfile.writeFileSync(testFilePath, testObj);
    
    // fs.writeFileSync returns undefined in Node.js
    assert.strictEqual(result, undefined);
  });

  it('should write JSON with replacer function when provided', () => {
    const testObj = { a: 1, b: 'secret', c: 3 };
    const replacer = (key, value) => key === 'b' ? undefined : value;
    
    jsonfile.writeFileSync(testFilePath, testObj, { replacer });
    const fileContent = fs.readFileSync(testFilePath, 'utf8');
    const parsedContent = JSON.parse(fileContent);
    
    assert.deepStrictEqual(parsedContent, { a: 1, c: 3 });
  });
});
