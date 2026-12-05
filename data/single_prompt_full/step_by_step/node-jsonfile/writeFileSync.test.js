const assert = require('assert');
const jsonfile = require('jsonfile');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');

describe('jsonfile.writeFileSync', () => {
  let mockFs;
  let originalFs;

  beforeEach(() => {
    // Create a mock fs implementation
    mockFs = {
      writeFileSync: sinon.stub().returns(undefined)
    };
    originalFs = jsonfile.__get__('_fs'); // Save original fs for restoration
  });

  afterEach(() => {
    jsonfile.__set__('_fs', originalFs); // Restore original fs
    sinon.restore();
  });

  it('should write object to file as JSON string', () => {
    const testFile = 'test.json';
    const testObj = { name: 'Test', value: 42 };

    jsonfile.writeFileSync(testFile, testObj);

    assert.ok(mockFs.writeFileSync.notCalled, 'should use default fs');
    // Check that default fs was called with proper stringified JSON
    const fs = jsonfile.__get__('_fs');
    const writeStub = sinon.stub(fs, 'writeFileSync');
    jsonfile.writeFileSync(testFile, testObj);
    assert.ok(writeStub.calledOnce);
    assert.deepStrictEqual(JSON.parse(writeStub.firstCall.args[1]), testObj);
  });

  it('should accept custom fs implementation', () => {
    const testFile = 'test.json';
    const testObj = { key: 'value' };

    const result = jsonfile.writeFileSync(testFile, testObj, { fs: mockFs });

    assert.ok(mockFs.writeFileSync.calledOnce);
    assert.strictEqual(result, undefined);
    assert.strictEqual(mockFs.writeFileSync.firstCall.args[0], testFile);
    assert.deepStrictEqual(JSON.parse(mockFs.writeFileSync.firstCall.args[1]), testObj);
  });

  it('should handle formatting options', () => {
    const testFile = 'test.json';
    const testObj = { a: 1, b: 2 };
    const spaces = 4;

    jsonfile.writeFileSync(testFile, testObj, { spaces, fs: mockFs });

    const writtenContent = mockFs.writeFileSync.firstCall.args[1];
    assert.ok(writtenContent.includes('\n    '), 'should have 4-space indentation');
    assert.deepStrictEqual(JSON.parse(writtenContent), testObj);
  });

  it('should handle circular references when option is set', () => {
    const testFile = 'test.json';
    const testObj = { a: 1 };
    testObj.self = testObj; // Create circular reference

    assert.throws(() => {
      jsonfile.writeFileSync(testFile, testObj, { fs: mockFs });
    }, TypeError);

    assert.doesNotThrow(() => {
      jsonfile.writeFileSync(testFile, testObj, { 
        fs: mockFs,
        replacer: (k, v) => k === 'self' ? '[Circular]' : v
      });
    });
  });

  it('should pass through fs.writeFileSync errors', () => {
    const testFile = 'test.json';
    const testObj = { valid: true };
    const expectedError = new Error('Permission denied');
    
    mockFs.writeFileSync.throws(expectedError);

    assert.throws(() => {
      jsonfile.writeFileSync(testFile, testObj, { fs: mockFs });
    }, expectedError);
  });

  it('should handle null and undefined values', () => {
    const testFile = 'test.json';

    jsonfile.writeFileSync(testFile, null, { fs: mockFs });
    assert.strictEqual(mockFs.writeFileSync.firstCall.args[1], 'null');

    mockFs.writeFileSync.resetHistory();
    jsonfile.writeFileSync(testFile, undefined, { fs: mockFs });
    assert.strictEqual(mockFs.writeFileSync.firstCall.args[1], undefined);
  });
});
