const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { Buffer } = require('buffer');
const { URL } = require('url');

const _fs = require('fs');
let stringify = JSON.stringify;

const { writeFileSync } = require('/UT/dataset/node-jsonfile/index.js');

describe('writeFileSync', function() {
  const testFilePath = path.join(__dirname, 'testfile.json');
  
  beforeEach(function() {
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  afterEach(function() {
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  it('should write object to file with default fs', function() {
    const testObj = { key: 'value' };
    const result = writeFileSync(testFilePath,testObj);
    
    assert.strictEqual(result, undefined);
    assert.strictEqual(fs.existsSync(testFilePath), true);
    const fileContent = fs.readFileSync(testFilePath, 'utf8');
    assert.strictEqual(fileContent.trim(), JSON.stringify(testObj));
  });

  it('should accept Buffer as file parameter', function() {
    const testObj = { buffer: 'test' };
    const fileBuffer = Buffer.from(testFilePath);
    writeFileSync(fileBuffer, testObj);
    
    assert.strictEqual(fs.existsSync(testFilePath), true);
  });

  it('should accept URL as file parameter',function() {
    const testObj = { url: 'test' };
    const fileUrl = new URL(`file://${testFilePath}`);
    writeFileSync(fileUrl, testObj);
    
    assert.strictEqual(fs.existsSync(testFilePath), true);
  });

  it('should accept file descriptor as file parameter', function() {
    const testObj = { fd: 'test' };
    const fd = fs.openSync(testFilePath, 'w');
    writeFileSync(fd, testObj);
    fs.closeSync(fd);
    
    assert.strictEqual(fs.existsSync(testFilePath), true);
  });

  it('should use custom fs implementation when provided', function() {
    const customFs = {
      writeFileSync: function(file, data, options) {
        assert.strictEqual(file, testFilePath);
        assert.strictEqual(data.trim(), JSON.stringify({ custom: 'test' }));
        return 'custom-return';
      }
    };
    
    const result = writeFileSync(testFilePath, { custom: 'test' }, { fs: customFs });
    assert.strictEqual(result, 'custom-return');
  });

  it('should pass options to stringify and fs.writeFileSync', function() {
    let stringifyCalled = false;
    const mockStringify = (obj, opts) => {
      stringifyCalled = true;
      assert.deepStrictEqual(obj, { options: 'test' });
      assert.strictEqual(opts.spaces, 2);
      return JSON.stringify(obj);
    };
    
    const originalStringify = stringify;
    stringify = mockStringify;
    
    let writeFileOptionsCalled = false;
    const customFs = {
      writeFileSync: function(file, data, options) {
        writeFileOptionsCalled = true;
        assert.strictEqual(options.spaces, 2);
      }
    };
    
    writeFileSync(testFilePath, { options: 'test' }, { spaces: 2, fs: customFs });
    assert.strictEqual(stringifyCalled, true);
    assert.strictEqual(writeFileOptionsCalled, true);
    
    stringify = originalStringify;
  });

  it('should throw error when fs.writeFileSync throws', function() {
    const customFs = {
      writeFileSync: function() {
        throw new Error('Filesystem error');
      }
    };
    
    assert.throws(
      () => writeFileSync(testFilePath, {}, { fs: customFs }),
      { message: 'Filesystem error' }
    );
  });

  it('should throw error when stringify throws', function() {
    const originalStringify = stringify;
    stringify = () => { throw new Error('Stringify error'); };
    
    assert.throws(
      () => writeFileSync(testFilePath, {}),
      { message: 'Stringify error' }
    );
    
    stringify = originalStringify;
  });

  it('should handle circular references based on stringify implementation', function() {
    const circularObj = { a: 'b' };
    circularObj.circularRef = circularObj;
    
    try {
      writeFileSync(testFilePath, circularObj);
      assert.ok(true);
    } catch (e) {
      assert.strictEqual(e.message.includes('circular'), true);
    }
  });

  it('should handle non-object inputs by delegating to stringify', function() {
    const testCases = ['string', 123, null, undefined];
    testCases.forEach(testCase => {
      writeFileSync(testFilePath, testCase);
      const content = fs.readFileSync(testFilePath, 'utf8');
      assert.strictEqual(content, JSON.stringify(testCase));
    });
  });

  it('should handle empty options object', function() {
    writeFileSync(testFilePath, {}, {});
    assert.strictEqual(fs.existsSync(testFilePath), true);
  });

  it('should handle null/undefined options', function() {
    writeFileSync(testFilePath, {}, { fs: null });
    writeFileSync(testFilePath, {}, { fs: undefined });
    assert.strictEqual(fs.existsSync(testFilePath), true);
  });

  it('should handle special characters in file path', function() {
    const specialPath = path.join(__dirname, 'test@file.json');
    writeFileSync(specialPath, { special: 'chars' });
    assert.strictEqual(fs.existsSync(specialPath), true);
    fs.unlinkSync(specialPath);
  });

  it('should handle very large objects', function() {
    const largeObj = { data: 'x'.repeat(1000000) };
    writeFileSync(testFilePath, largeObj);
    assert.strictEqual(fs.existsSync(testFilePath), true);
  });
});