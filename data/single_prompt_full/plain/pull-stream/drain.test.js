const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.drain', function() {
  it('should process all data from a stream', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const processed = [];
    
    pull_stream(
      source,
      pull_stream.drain(function(data) {
        processed.push(data);
      }, function(err) {
        assert.ifError(err);
        assert.deepStrictEqual(processed, [1, 2, 3]);
        done();
      })
    );
  });

  it('should stop processing when op returns false', function(done) {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const processed = [];
    
    pull_stream(
      source,
      pull_stream.drain(function(data) {
        processed.push(data);
        return data < 3; // stop after 3
      }, function(err) {
        assert.ifError(err);
        assert.deepStrictEqual(processed, [1, 2, 3]);
        done();
      })
    );
  });

  it('should handle empty streams', function(done) {
    const source = pull_stream.values([]);
    let called = false;
    
    pull_stream(
      source,
      pull_stream.drain(function(data) {
        called = true;
      }, function(err) {
        assert.ifError(err);
        assert.strictEqual(called, false);
        done();
      })
    );
  });

  it('should handle errors from source', function(done) {
    const error = new Error('test error');
    const source = function(abort, cb) {
      cb(error);
    };
    
    pull_stream(
      source,
      pull_stream.drain(null, function(err) {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should throw error when no done callback is provided and stream errors', function(done) {
    const error = new Error('test error');
    const source = function(abort, cb) {
      cb(error);
    };
    
    try {
      pull_stream(
        source,
        pull_stream.drain(null)
      );
      done(new Error('Expected error to be thrown'));
    } catch (err) {
      assert.strictEqual(err, error);
      done();
    }
  });

  it('should support aborting the stream', function(done) {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const processed = [];
    const drain = pull_stream.drain(function(data) {
      processed.push(data);
      if (data === 3) {
        drain.abort();
      }
    }, function(err) {
      assert.ifError(err);
      assert.deepStrictEqual(processed, [1, 2, 3]);
      done();
    });
    
    pull_stream(source, drain);
  });

  it('should support aborting with an error', function(done) {
    const error = new Error('abort error');
    const source = pull_stream.values([1, 2, 3]);
    const drain = pull_stream.drain(null, function(err) {
      assert.strictEqual(err, error);
      done();
    });
    
    drain.abort(error);
    pull_stream(source, drain);
  });
});
