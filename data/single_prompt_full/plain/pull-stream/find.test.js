const assert = require('assert');
const pull_stream = require('pull-stream');
const { drain } = pull_stream;

describe('pull_stream.find', function() {
  it('should find the first matching item in the stream', function(done) {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const testFn = (x) => x > 3;
    
    pull_stream(
      source,
      pull_stream.find(testFn, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 4);
        done();
      })
    );
  });

  it('should call back with null when no match found', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const testFn = (x) => x > 5;
    
    pull_stream(
      source,
      pull_stream.find(testFn, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should handle when test is a property name', function(done) {
    const source = pull_stream.values([
      { id: 1, name: 'foo' },
      { id: 2, name: 'bar' },
      { id: 3, name: 'baz' }
    ]);
    
    pull_stream(
      source,
      pull_stream.find('name', function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, { id: 1, name: 'foo' });
        done();
      })
    );
  });

  it('should handle when test is missing and callback is used as test', function(done) {
    const source = pull_stream.values([false, 0, '', null, undefined, 'found']);
    
    pull_stream(
      source,
      pull_stream.find(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 'found');
        done();
      })
    );
  });

  it('should handle stream errors', function(done) {
    const error = new Error('test error');
    const source = (abort, cb) => cb(error);
    
    pull_stream(
      source,
      pull_stream.find(() => true, function(err, result) {
        assert.strictEqual(err, error);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should only call back once when match is found', function(done) {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    let callbackCount = 0;
    const testFn = (x) => x > 2;
    
    pull_stream(
      source,
      pull_stream.find(testFn, function(err, result) {
        callbackCount++;
        assert.ifError(err);
        assert.strictEqual(result, 3);
        assert.strictEqual(callbackCount, 1);
        done();
      })
    );
  });
});
