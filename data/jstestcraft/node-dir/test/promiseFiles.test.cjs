const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const { promiseFiles } = require('/UT/dataset/node-dir/lib/paths.js');
const fs = require('fs');

// Mock the exports.files function for testing
exports.files = function(dir, type, cb, options) {
  // This can be replaced with a mock implementation
};

describe('promiseFiles', function() {
  let filesStub;

  beforeEach(function() {
    // Set up a stub for the exports.files function
    filesStub = sinon.stub(exports, 'files');
  });

  afterEach(function() {
    // Restore the original exports.files function
    filesStub.restore();
  });

  it('should return a promise that resolves with data', async function() {
    const expectedData = ['file1.js', 'file2.js'];
    filesStub.yields(null, expectedData);

    const result = await promiseFiles('/some/dir', 'file');
    assert.deepStrictEqual(result, expectedData);
  });

  it('should return a promise that rejects with an error', async function() {
    const expectedError = new Error('Test error');
    filesStub.yields(expectedError);

    await assert.rejects(async () => {
      await promiseFiles('/some/dir', 'file');
    }, expectedError);
  });

  it('should default to "file" type if type is not provided', async function() {
    filesStub.yields(null, []);

    await promiseFiles('/some/dir');
    assert.strictEqual(filesStub.firstCall.args[1], 'file');
  });

  it('should handle null and undefined directories', async function() {
    filesStub.yields(null, []);
    
    await assert.rejects(async () => {
      await promiseFiles(null, 'file');
    }, /Cannot read property/);

    await assert.rejects(async () => {
      await promiseFiles(undefined, 'file');
    }, /Cannot read property/);
  });

  it('should handle empty strings and invalid type inputs', async function() {
    filesStub.yields(null, []);
    
    await promiseFiles('/some/dir', '');
    assert.strictEqual(filesStub.firstCall.args[1], '');

    await promiseFiles('/some/dir', 123);
    assert.strictEqual(filesStub.firstCall.args[1], 123);

    await promiseFiles('/some/dir', null);
    assert.strictEqual(filesStub.firstCall.args[1], 'file');

    await promiseFiles('/some/dir', undefined);
    assert.strictEqual(filesStub.firstCall.args[1], 'file');
  });

  it('should pass options to the files function', async function() {
    const options = { recursive: true };
    filesStub.yields(null, []);

    await promiseFiles('/some/dir', 'file', options);
    assert.strictEqual(filesStub.firstCall.args[3], options);
  });

  it('should reject if files function throws an error', async function() {
    const expectedError = new Error('Function error');
    filesStub.throws(expectedError);

    await assert.rejects(async () => {
      await promiseFiles('/some/dir', 'file');
    }, expectedError);
  });

  it('should handle promise rejection correctly', async function() {
    filesStub.yields(null, null);

    await assert.doesNotReject(async () => {
      const result = await promiseFiles('/some/dir', 'file');
      assert.strictEqual(result, null);
    });
  });
});