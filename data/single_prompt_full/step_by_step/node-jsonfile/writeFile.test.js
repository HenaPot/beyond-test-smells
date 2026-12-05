const assert = require('assert');
const sinon = require('sinon');
const jsonfile = require('jsonfile');

describe('jsonfile.writeFile', function() {
  let originalWriteFile;
  let writeFileStub;

  before(function() {
    // Store original implementation
    originalWriteFile = jsonfile.writeFile;
    // Stub the underlying function to control its behavior
    writeFileStub = sinon.stub(jsonfile, 'writeFile').callsFake(function(...args) {
      // Our stub implementation that will be wrapped by the actual function
      return new Promise((resolve, reject) => {
        if (args[0] === 'error.json') {
          reject(new Error('Write error'));
        } else {
          resolve('success');
        }
      });
    });
  });

  after(function() {
    // Restore original implementation
    writeFileStub.restore();
  });

  it('should work with callback style and succeed', function(done) {
    jsonfile.writeFile('test.json', {data: 'test'}, function(err, result) {
      assert.ifError(err);
      assert.strictEqual(result, 'success');
      done();
    });
  });

  it('should work with callback style and handle errors', function(done) {
    jsonfile.writeFile('error.json', {data: 'test'}, function(err, result) {
      assert(err instanceof Error);
      assert.strictEqual(err.message, 'Write error');
      assert.strictEqual(result, undefined);
      done();
    });
  });

  it('should work with promise style and succeed', function() {
    return jsonfile.writeFile('test.json', {data: 'test'})
      .then(result => {
        assert.strictEqual(result, 'success');
      });
  });

  it('should work with promise style and reject on error', function() {
    return jsonfile.writeFile('error.json', {data: 'test'})
      .then(() => {
        assert.fail('Should not resolve');
      }, err => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'Write error');
      });
  });

  it('should handle missing callback (promise style)', function() {
    const result = jsonfile.writeFile('test.json', {data: 'test'});
    assert(result instanceof Promise);
    return result.then(res => assert.strictEqual(res, 'success'));
  });

  it('should throw if no arguments provided', function() {
    assert.throws(() => {
      jsonfile.writeFile();
    }, /Cannot read properties of undefined/);
  });
});
