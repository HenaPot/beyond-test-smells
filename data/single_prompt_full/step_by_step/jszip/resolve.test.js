const assert = require('assert');
const jszip = require('jszip');

describe('jszip.external.Promise.resolve', function() {
  it('should resolve with a simple value', function(done) {
    const value = 'test';
    const promise = jszip.external.Promise.resolve(value);
    
    assert(promise instanceof Promise);
    promise.then((resolvedValue) => {
      assert.strictEqual(resolvedValue, value);
      done();
    }).catch(done);
  });

  it('should resolve with an object', function(done) {
    const obj = { key: 'value' };
    jszip.external.Promise.resolve(obj).then((resolved) => {
      assert.deepStrictEqual(resolved, obj);
      done();
    }).catch(done);
  });

  it('should resolve with undefined when no value given', function(done) {
    jszip.external.Promise.resolve().then((resolved) => {
      assert.strictEqual(resolved, undefined);
      done();
    }).catch(done);
  });

  it('should return the same promise when given a promise', function(done) {
    const originalPromise = Promise.resolve('original');
    const wrappedPromise = jszip.external.Promise.resolve(originalPromise);
    
    assert.strictEqual(originalPromise, wrappedPromise);
    done();
  });

  it('should handle thenable objects', function(done) {
    const thenable = {
      then: function(resolve) {
        resolve('thenable result');
      }
    };
    
    jszip.external.Promise.resolve(thenable).then((resolved) => {
      assert.strictEqual(resolved, 'thenable result');
      done();
    }).catch(done);
  });

  it('should properly chain with .then()', function(done) {
    jszip.external.Promise.resolve('first')
      .then(val => val + ' second')
      .then(val => {
        assert.strictEqual(val, 'first second');
        done();
      })
      .catch(done);
  });

  it('should handle null value', function(done) {
    jszip.external.Promise.resolve(null).then((resolved) => {
      assert.strictEqual(resolved, null);
      done();
    }).catch(done);
  });
});
