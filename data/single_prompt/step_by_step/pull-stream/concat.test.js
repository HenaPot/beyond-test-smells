const assert = require('assert');
const pull_stream = require('pull-stream');
const concat = pull_stream.concat;

describe('pull_stream.concat', function() {
  it('should concatenate multiple strings', function(done) {
    pull_stream(
      pull_stream.values(['hello', ' ', 'world']),
      concat(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 'hello world');
        done();
      })
    );
  });

  it('should return empty string for empty stream', function(done) {
    pull_stream(
      pull_stream.values([]),
      concat(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, '');
        done();
      })
    );
  });

  it('should handle single item stream', function(done) {
    pull_stream(
      pull_stream.values(['single']),
      concat(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 'single');
        done();
      })
    );
  });

  it('should convert non-string values to strings', function(done) {
    pull_stream(
      pull_stream.values([42, ' ', true]),
      concat(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, '42 true');
        done();
      })
    );
  });

  it('should handle empty string items', function(done) {
    pull_stream(
      pull_stream.values(['start', '', 'end']),
      concat(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 'startend');
        done();
      })
    );
  });

  it('should propagate stream errors', function(done) {
    const error = new Error('test error');
    const source = function(end, cb) {
      cb(error);
    };

    pull_stream(
      source,
      concat(function(err, result) {
        assert.strictEqual(err, error);
        assert.strictEqual(result, undefined);
        done();
      })
    );
  });
});
