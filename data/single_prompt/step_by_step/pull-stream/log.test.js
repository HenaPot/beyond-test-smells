const assert = require('assert');
const pull_stream = require('pull-stream');
const { Readable } = require('stream');
const sinon = require('sinon');

describe('pull_stream.log', function() {
  let consoleStub;

  beforeEach(function() {
    // Stub console.log before each test
    consoleStub = sinon.stub(console, 'log');
  });

  afterEach(function() {
    // Restore console.log after each test
    consoleStub.restore();
  });

  it('should log all received values', function(done) {
    const values = [1, 'two', { three: 3 }, [4, 4, 4]];
    
    pull_stream(
      pull_stream.values(values),
      pull_stream.log(function(err) {
        try {
          assert.ifError(err);
          // Verify all values were logged
          assert.strictEqual(consoleStub.callCount, values.length);
          values.forEach((val, i) => {
            assert.deepStrictEqual(consoleStub.args[i][0], val);
          });
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      })
    );
  });

  it('should call done callback when stream ends', function(done) {
    pull_stream(
      pull_stream.values([]),
      pull_stream.log(function(err) {
        try {
          assert.ifError(err);
          assert.strictEqual(consoleStub.callCount, 0);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      })
    );
  });

  it('should handle empty stream', function(done) {
    pull_stream(
      pull_stream.values([]),
      pull_stream.log(function(err) {
        try {
          assert.ifError(err);
          assert.strictEqual(consoleStub.callCount, 0);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      })
    );
  });

  it('should handle error in stream', function(done) {
    const testError = new Error('Test error');
    
    pull_stream(
      pull_stream.values([1, 2, testError, 3]),
      pull_stream.log(function(err) {
        try {
          assert.strictEqual(err, testError);
          // Should have logged values before the error
          assert.strictEqual(consoleStub.callCount, 2);
          assert.deepStrictEqual(consoleStub.args[0][0], 1);
          assert.deepStrictEqual(consoleStub.args[1][0], 2);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      })
    );
  });

  it('should log undefined and null values', function(done) {
    pull_stream(
      pull_stream.values([undefined, null]),
      pull_stream.log(function(err) {
        try {
          assert.ifError(err);
          assert.strictEqual(consoleStub.callCount, 2);
          assert.strictEqual(consoleStub.args[0][0], undefined);
          assert.strictEqual(consoleStub.args[1][0], null);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      })
    );
  });

  it('should handle large objects', function(done) {
    const largeObj = { data: 'x'.repeat(10000) };
    
    pull_stream(
      pull_stream.values([largeObj]),
      pull_stream.log(function(err) {
        try {
          assert.ifError(err);
          assert.strictEqual(consoleStub.callCount, 1);
          assert.deepStrictEqual(consoleStub.args[0][0], largeObj);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      })
    );
  });
});
