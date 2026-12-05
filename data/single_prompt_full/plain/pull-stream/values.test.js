const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.values', function() {
  it('should return an empty stream when no array is provided', function(done) {
    const source = pull_stream.values(null);
    
    source(null, function(end, data) {
      assert.strictEqual(end, true, 'should end immediately with no data');
      done();
    });
  });

  it('should handle abort when no array is provided', function(done) {
    const source = pull_stream.values(null);
    const abortError = new Error('aborted');
    
    source(abortError, function(end, data) {
      assert.strictEqual(end, abortError, 'should return the abort error');
      done();
    });
  });

  it('should stream all values from an array', function(done) {
    const testArray = [1, 2, 3];
    const source = pull_stream.values(testArray);
    const results = [];
    
    function next(end, data) {
      if (end === true) {
        assert.deepStrictEqual(results, testArray, 'should have streamed all values');
        return done();
      }
      if (end) return done(end);
      
      results.push(data);
      source(null, next);
    }
    
    source(null, next);
  });

  it('should convert object values to array and stream them', function(done) {
    const testObj = { a: 1, b: 2, c: 3 };
    const expectedValues = [1, 2, 3];
    const source = pull_stream.values(testObj);
    const results = [];
    
    function next(end, data) {
      if (end === true) {
        assert.deepStrictEqual(results, expectedValues, 'should have streamed all object values');
        return done();
      }
      if (end) return done(end);
      
      results.push(data);
      source(null, next);
    }
    
    source(null, next);
  });

  it('should handle abort during streaming', function(done) {
    const testArray = [1, 2, 3];
    const source = pull_stream.values(testArray);
    const abortError = new Error('aborted');
    
    source(null, function(end, data) {
      assert.strictEqual(end, null, 'should not have ended yet');
      assert.strictEqual(data, 1, 'should have received first value');
      
      // Now abort
      source(abortError, function(end, data) {
        assert.strictEqual(end, abortError, 'should return the abort error');
        done();
      });
    });
  });

  it('should call onAbort callback when provided', function(done) {
    let abortCalled = false;
    const onAbort = function(err) {
      abortCalled = true;
      assert.strictEqual(err.message, 'aborted', 'should receive abort error');
    };
    
    const source = pull_stream.values([1, 2, 3], onAbort);
    const abortError = new Error('aborted');
    
    source(abortError, function(end, data) {
      assert.strictEqual(end, abortError, 'should return the abort error');
      assert.strictEqual(abortCalled, true, 'onAbort callback should have been called');
      done();
    });
  });
});
