const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const paths = require('/UT/dataset/node-dir/lib/paths.js');

describe('subdirs', function() {
  let filesStub;

  beforeEach(function() {
    filesStub = sinon.stub(paths, 'files');
  });

  afterEach(function() {
    filesStub.restore();
  });

  it('should call callback with error if files returns error', function(done) {
    const error = new Error('Test error');
    filesStub.callsArgWith(2, error);

    paths.subdirs('/some/dir', (err, result) => {
      assert.strictEqual(err, error);
      assert.strictEqual(result, undefined);
      done();
    });
  });

  it('should combine files and dirs if type is "combine"', function(done) {
    const mockData = { files: ['file1.js'], dirs: ['dir1'] };
    filesStub.callsArgWith(2, null, mockData);

    paths.subdirs('/some/dir', (err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, ['file1.js', 'dir1']);
      done();
    }, 'combine');
  });

  it('should return result directly if options.sync is true', function() {
    const mockData = { files: ['file1.js'], dirs: ['dir1'] };
    filesStub.returns(mockData);

    const result = paths.subdirs('/some/dir', null, 'combine', { sync: true });
    assert.deepStrictEqual(result, ['file1.js', 'dir1']);
  });

  it('should callback with dirs only if type is not "combine"', function(done) {
    const mockData = { files: ['file1.js'], dirs: ['dir1'] };
    filesStub.callsArgWith(2, null, mockData);

    paths.subdirs('/some/dir', (err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, ['dir1']);
      done();
    });
  });
  
  it('should return files only if type is "files"', function(done) {
    const mockData = { files: ['file1.js'], dirs: ['dir1'] };
    filesStub.callsArgWith(2, null, mockData);

    paths.subdirs('/some/dir', (err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, ['file1.js']);
      done();
    }, 'files');
  });

  it('should handle empty directory correctly', function(done) {
    const mockData = { files: [], dirs: [] };
    filesStub.callsArgWith(2, null, mockData);

    paths.subdirs('/some/empty/dir', (err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, []);
      done();
    });
  });

  it('should throw error if dir is not a string', function(done) {
    try {
      paths.subdirs(null, () => {});
    } catch (err) {
      assert.strictEqual(err instanceof TypeError, true);
      done();
    }
  });

  it('should not fail when callback is not provided in sync mode', function() {
    const mockData = { files: ['file1.js'], dirs: ['dir1'] };
    filesStub.returns(mockData);

    const result = paths.subdirs('/some/dir', null, 'combine', { sync: true });
    assert.deepStrictEqual(result, ['file1.js', 'dir1']);
  });
});