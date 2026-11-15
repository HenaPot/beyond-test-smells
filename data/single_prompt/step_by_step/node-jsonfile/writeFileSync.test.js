const assert = require('assert');
const jsonfile = require('jsonfile');
const { describe, it, beforeEach, afterEach } = require('mocha');
const fs = require('fs');
const path = require('path');
const sinon = require('sinon');

describe('jsonfile.writeFileSync', () => {
  let mockFs;
  const testFile = path.join(__dirname, 'test.json');

  beforeEach(() => {
    // Create a mock filesystem
    mockFs = {
      writeFileSync: sinon.stub().returns(undefined)
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should write a simple object to file', () => {
    const obj = { name: 'test', value: 42 };
    const result = jsonfile.writeFileSync(testFile, obj);
    
    assert.strictEqual(result, undefined);
    sinon.assert.calledOnce(fs.writeFileSync);
    const writtenContent = fs.writeFileSync.firstCall.args[1];
    assert.strictEqual(writtenContent, JSON.stringify(obj));
  });

  it('should handle formatting options', () => {
    const obj = { a: 1, b: 2 };
    const options = { spaces: 2 };
    jsonfile.writeFileSync(testFile, obj, options);
    
    const writtenContent = fs.writeFileSync.firstCall.args[1];
    assert.strictEqual(writtenContent, JSON.stringify(obj, null, 2));
  });

  it('should accept custom fs implementation', () => {
    const obj = { test: true };
    const options = { fs: mockFs };
    const result = jsonfile.writeFileSync(testFile, obj, options);
    
    assert.strictEqual(result, undefined);
    sinon.assert.calledOnce(mockFs.writeFileSync);
    sinon.assert.notCalled(fs.writeFileSync);
  });

  it('should throw for circular references', () => {
    const obj = {};
    obj.circular = obj;
    
    assert.throws(() => {
      jsonfile.writeFileSync(testFile, obj);
    }, TypeError);
  });

  it('should throw for invalid file paths', () => {
    const invalidPath = '/nonexistent/path/test.json';
    const obj = { valid: true };
    
    assert.throws(() => {
      jsonfile.writeFileSync(invalidPath, obj);
    }, Error);
  });

  it('should handle empty objects', () => {
    const obj = {};
    jsonfile.writeFileSync(testFile, obj);
    
    const writtenContent = fs.writeFileSync.firstCall.args[1];
    assert.strictEqual(writtenContent, '{}');
  });

  it('should handle null values', () => {
    const obj = { value: null };
    jsonfile.writeFileSync(testFile, obj);
    
    const writtenContent = fs.writeFileSync.firstCall.args[1];
    assert.strictEqual(writtenContent, JSON.stringify(obj));
  });

  it('should use replacer function when provided', () => {
    const obj = { a: 1, b: 2, secret: 'hide-me' };
    const replacer = (key, value) => key === 'secret' ? undefined : value;
    const options = { replacer };
    
    jsonfile.writeFileSync(testFile, obj, options);
    const writtenContent = fs.writeFileSync.firstCall.args[1];
    assert.strictEqual(writtenContent, '{"a":1,"b":2}');
  });
});
