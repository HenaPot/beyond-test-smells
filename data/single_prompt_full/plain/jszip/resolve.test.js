const assert = require('assert');
const jszip = require('jszip');

describe('jszip.external.Promise.resolve', function() {
  // Test basic resolution with a primitive value
  it('should resolve with a primitive value', function(done) {
    const value = 42;
    jszip.external.Promise.resolve(value)
      .then((result) => {
        assert.strictEqual(result, value);
        done();
      })
      .catch(done);
  });

  // Test resolution with an object
  it('should resolve with an object', function(done) {
    const obj = { key: 'value' };
    jszip.external.Promise.resolve(obj)
      .then((result) => {
        assert.deepStrictEqual(result, obj);
        done();
      })
      .catch(done);
  });

  // Test resolution with another promise
  it('should resolve with another promise', function(done) {
    const innerPromise = Promise.resolve('nested');
    jszip.external.Promise.resolve(innerPromise)
      .then((result) => {
        assert.strictEqual(result, 'nested');
        done();
      })
      .catch(done);
  });

  // Test that resolution happens asynchronously
  it('should resolve asynchronously', function(done) {
    let asyncCheck = false;
    jszip.external.Promise.resolve('async')
      .then(() => {
        assert.strictEqual(asyncCheck, true);
        done();
      });
    
    // This should run before the promise resolves
    asyncCheck = true;
  });

  // Test error case (though resolve shouldn't reject)
  it('should not reject when given a rejected promise', function(done) {
    const rejectedPromise = Promise.reject(new Error('test error'));
    jszip.external.Promise.resolve(rejectedPromise)
      .then(() => {
        // This should actually be caught in the catch handler below
        done(new Error('Should not have resolved'));
      })
      .catch(() => {
        // This is expected behavior - the rejected promise gets wrapped
        done();
      });
  });
});
