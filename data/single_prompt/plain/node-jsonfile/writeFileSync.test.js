const assert = require('assert');
const fs = require('fs');
const path = require('path');
const jsonfile = require('jsonfile');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('jsonfile.writeFileSync', () => {
  const testFile = path.join(__dirname, 'test.json');
  const testFile2 = path.join(__dirname, 'test2.json');
  const mockFs = {
    writeFileSync: (file, data, options) => {
      mockFs.lastWrite = { file, data, options };
    }
  };

  beforeEach(() => {
    // Clean up any existing test files
    try { fs.unlinkSync(testFile); } catch (e) {}
    try { fs.unlinkSync(testFile2); } catch (e) {}
  });

  afterEach(() => {
    // Clean up after tests
    try { fs.unlinkSync(testFile); } catch (e) {}
    try { fs.unlinkSync(testFile2); } catch (e) {}
  });

  it('should write JSON to file synchronously', () => {
    const testObj = { foo: 'bar' };
    const result = jsonfile.writeFileSync(testFile, testObj);

    // Verify file exists and has correct content
    const fileContent = fs.readFileSync(testFile, 'utf8');
    assert.strictEqual(fileContent, JSON.stringify(testObj));
  });

  it('should accept options parameter', () => {
    const testObj = { foo: 'bar' };
    const options = { spaces: 2 };
    jsonfile.writeFileSync(testFile, testObj, options);

    // Verify file was written with pretty printing
    const fileContent = fs.readFileSync(testFile, 'utf8');
    assert.strictEqual(fileContent, JSON.stringify(testObj, null, 2));
  });

  it('should use custom fs implementation when provided', () => {
    const testObj = { foo: 'bar' };
    const options = { fs: mockFs };
    jsonfile.writeFileSync(testFile2, testObj, options);

    // Verify mock fs was called with correct parameters
    assert.deepStrictEqual(mockFs.lastWrite.data, JSON.stringify(testObj));
    assert.strictEqual(mockFs.lastWrite.file, testFile2);
    assert.deepStrictEqual(mockFs.lastWrite.options, options);
  });

  it('should return whatever fs.writeFileSync returns', () => {
    const mockFsWithReturn = {
      writeFileSync: () => 'test-return-value'
    };
    const testObj = { foo: 'bar' };
    const result = jsonfile.writeFileSync(testFile, testObj, { fs: mockFsWithReturn });

    assert.strictEqual(result, 'test-return-value');
  });

  it('should handle ENOENT errors', () => {
    const invalidPath = '/nonexistent/path/test.json';
    const testObj = { foo: 'bar' };

    assert.throws(() => {
      jsonfile.writeFileSync(invalidPath, testObj);
    }, /ENOENT/);
  });

  it('should handle JSON.stringify errors', () => {
    const circularObj = {};
    circularObj.circular = circularObj;

    assert.throws(() => {
      jsonfile.writeFileSync(testFile, circularObj);
    }, /Converting circular structure to JSON/);
  });
});
