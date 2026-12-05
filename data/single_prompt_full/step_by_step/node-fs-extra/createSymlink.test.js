const assert = require('assert');
const { describe, it, beforeEach } = require('mocha');
const sinon = require('sinon');

describe('fs_extra.createSymlink wrapper function', () => {
  let fn;
  let wrapper;

  beforeEach(() => {
    fn = sinon.stub();
    wrapper = function (...args) {
      const cb = args[args.length - 1];
      if (typeof cb !== 'function') return fn.apply(this, args);
      else {
        args.pop();
        fn.apply(this, args).then(r => cb(null, r), cb);
      }
    };
  });

  it('should call fn directly when no callback provided', () => {
    const testArgs = ['src', 'dest'];
    fn.resolves('success');
    
    const result = wrapper(...testArgs);
    
    sinon.assert.calledOnceWithExactly(fn, ...testArgs);
    assert(result instanceof Promise, 'Should return a promise');
  });

  it('should use callback when provided and resolve successfully', (done) => {
    const testArgs = ['src', 'dest'];
    const callback = sinon.spy((err, result) => {
      try {
        assert.strictEqual(err, null);
        assert.strictEqual(result, 'success');
        sinon.assert.calledOnce(callback);
        done();
      } catch (e) {
        done(e);
      }
    });
    
    fn.resolves('success');
    wrapper(...[...testArgs, callback]);
    
    sinon.assert.calledOnceWithExactly(fn, ...testArgs);
  });

  it('should use callback when provided and handle rejection', (done) => {
    const testArgs = ['src', 'dest'];
    const error = new Error('Failed');
    const callback = sinon.spy((err) => {
      try {
        assert.strictEqual(err, error);
        sinon.assert.calledOnce(callback);
        done();
      } catch (e) {
        done(e);
      }
    });
    
    fn.rejects(error);
    wrapper(...[...testArgs, callback]);
    
    sinon.assert.calledOnceWithExactly(fn, ...testArgs);
  });

  it('should handle non-function last argument as non-callback case', () => {
    const testArgs = ['src', 'dest', 'not-a-function'];
    fn.resolves('success');
    
    const result = wrapper(...testArgs);
    
    sinon.assert.calledOnceWithExactly(fn, ...testArgs);
    assert(result instanceof Promise, 'Should return a promise');
  });

  it('should reject promise when no callback and fn rejects', async () => {
    const testArgs = ['src', 'dest'];
    const error = new Error('Failed');
    fn.rejects(error);
    
    try {
      await wrapper(...testArgs);
      assert.fail('Should have thrown error');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });
});
