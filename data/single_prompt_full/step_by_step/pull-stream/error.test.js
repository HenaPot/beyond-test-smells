const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.error', () => {
  it('should return a source function that calls back with the error', () => {
    const err = new Error('test error');
    const source = pull_stream.error(err);
    
    source(null, (actualErr) => {
      assert.strictEqual(actualErr, err);
    });
  });

  it('should work with any error value (Error instance)', () => {
    const err = new TypeError('type error');
    const source = pull_stream.error(err);
    
    source(null, (actualErr) => {
      assert.strictEqual(actualErr, err);
    });
  });

  it('should work with string errors', () => {
    const err = 'simple string error';
    const source = pull_stream.error(err);
    
    source(null, (actualErr) => {
      assert.strictEqual(actualErr, err);
    });
  });

  it('should work with falsy error values (null)', () => {
    const source = pull_stream.error(null);
    
    source(null, (actualErr) => {
      assert.strictEqual(actualErr, null);
    });
  });

  it('should work with falsy error values (undefined)', () => {
    const source = pull_stream.error(undefined);
    
    source(null, (actualErr) => {
      assert.strictEqual(actualErr, undefined);
    });
  });

  it('should ignore the abort parameter', () => {
    const err = new Error('abort test');
    const source = pull_stream.error(err);
    
    // Test with abort=true
    source(true, (actualErr) => {
      assert.strictEqual(actualErr, err);
    });
    
    // Test with abort=false
    source(false, (actualErr) => {
      assert.strictEqual(actualErr, err);
    });
  });

  it('should consistently return the same error on multiple calls', () => {
    const err = new Error('multi call');
    const source = pull_stream.error(err);
    
    let callCount = 0;
    const callback = (actualErr) => {
      callCount++;
      assert.strictEqual(actualErr, err);
    };
    
    source(null, callback);
    source(null, callback);
    source(null, callback);
    
    assert.strictEqual(callCount, 3);
  });
});
