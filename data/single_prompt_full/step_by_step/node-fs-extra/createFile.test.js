const assert = require('assert');
const sinon = require('sinon');
const fs_extra = require('fs-extra');

// Mock the underlying fn that the wrapper will use
const mockFn = sinon.stub();

// The wrapper function we're testing (recreated here for testing)
function createFileWrapper(...args) {
  const cb = args[args.length - 1];
  if (typeof cb !== 'function') return mockFn.apply(this, args);
  else {
    args.pop();
    mockFn.apply(this, args).then(r => cb(null, r), cb);
  }
}

describe('fs_extra.createFile wrapper', function() {
  beforeEach(function() {
    mockFn.reset();
  });

  it('should work in promise style', async function() {
    const expectedResult = 'success';
    mockFn.resolves(expectedResult);
    
    const result = await createFileWrapper('file.txt');
    assert.strictEqual(result, expectedResult);
    assert(mockFn.calledOnceWithExactly('file.txt'));
  });

  it('should work in callback style', function(done) {
    const expectedResult = 'success';
    mockFn.resolves(expectedResult);
    
    createFileWrapper('file.txt', (err, result) => {
      try {
        assert.strictEqual(err, null);
        assert.strictEqual(result, expectedResult);
        assert(mockFn.calledOnceWithExactly('file.txt'));
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('should handle errors in promise style', async function() {
    const expectedError = new Error('failed');
    mockFn.rejects(expectedError);
    
    await assert.rejects(
      createFileWrapper('file.txt'),
      expectedError
    );
  });

  it('should handle errors in callback style', function(done) {
    const expectedError = new Error('failed');
    mockFn.rejects(expectedError);
    
    createFileWrapper('file.txt', (err, result) => {
      try {
        assert.strictEqual(err, expectedError);
        assert.strictEqual(result, undefined);
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('should handle multiple arguments', async function() {
    mockFn.resolves('ok');
    
    // Test promise style
    await createFileWrapper('file.txt', { flag: 'w' });
    assert(mockFn.calledOnceWithExactly('file.txt', { flag: 'w' }));
    mockFn.reset();

    // Test callback style
    createFileWrapper('file.txt', { flag: 'w' }, () => {
      assert(mockFn.calledOnceWithExactly('file.txt', { flag: 'w' }));
    });
  });

  it('should handle no arguments (edge case)', async function() {
    mockFn.resolves('ok');
    
    // Test promise style
    await createFileWrapper();
    assert(mockFn.calledOnceWithExactly());
    mockFn.reset();

    // Test callback style
    createFileWrapper(() => {
      assert(mockFn.calledOnceWithExactly());
    });
  });
});
