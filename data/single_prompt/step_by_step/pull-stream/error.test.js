const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.error', () => {
  it('should call back immediately with the provided error', (done) => {
    const testError = new Error('test error');
    const source = pull_stream.error(testError);
    
    source(null, (err, data) => {
      assert.strictEqual(err, testError);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should ignore the abort flag', (done) => {
    const testError = new Error('abort test');
    const source = pull_stream.error(testError);
    
    // Pass true for abort
    source(true, (err, data) => {
      assert.strictEqual(err, testError);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should work with string errors', (done) => {
    const errorMsg = 'string error';
    const source = pull_stream.error(errorMsg);
    
    source(null, (err, data) => {
      assert.strictEqual(err, errorMsg);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should work with undefined error', (done) => {
    const source = pull_stream.error(undefined);
    
    source(null, (err, data) => {
      assert.strictEqual(err, undefined);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should return the same error on multiple reads', (done) => {
    const testError = new Error('multi-read');
    const source = pull_stream.error(testError);
    
    source(null, (err1, data1) => {
      assert.strictEqual(err1, testError);
      assert.strictEqual(data1, undefined);
      
      source(null, (err2, data2) => {
        assert.strictEqual(err2, testError);
        assert.strictEqual(data2, undefined);
        done();
      });
    });
  });
});
