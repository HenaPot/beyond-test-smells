const assert = require('assert');
const pull_stream = require('pull-stream');
const sinon = require('sinon');

describe('pull_stream.log', function() {
  let consoleStub;

  beforeEach(function() {
    // Mock console.log before each test
    consoleStub = sinon.stub(console, 'log');
  });

  afterEach(function() {
    // Restore console.log after each test
    consoleStub.restore();
  });

  it('should log each data item to console', function(done) {
    const source = pull_stream.values([1, 'a', {key: 'value'}]);
    
    pull_stream(
      source,
      pull_stream.log(function(err) {
        assert.ifError(err);
        
        // Verify console.log was called for each item
        assert.strictEqual(consoleStub.callCount, 3);
        assert.deepStrictEqual(consoleStub.getCall(0).args, [1]);
        assert.deepStrictEqual(consoleStub.getCall(1).args, ['a']);
        assert.deepStrictEqual(consoleStub.getCall(2).args, [{key: 'value'}]);
        
        done();
      })
    );
  });

  it('should work with empty stream', function(done) {
    const source = pull_stream.values([]);
    
    pull_stream(
      source,
      pull_stream.log(function(err) {
        assert.ifError(err);
        assert.strictEqual(consoleStub.callCount, 0);
        done();
      })
    );
  });

  it('should propagate stream errors', function(done) {
    const source = function(abort, cb) {
      cb(new Error('test error'));
    };
    
    pull_stream(
      source,
      pull_stream.log(function(err) {
        assert(err);
        assert.strictEqual(err.message, 'test error');
        assert.strictEqual(consoleStub.callCount, 0);
        done();
      })
    );
  });

  it('should work without done callback', function(done) {
    const source = pull_stream.values(['test']);
    
    const sink = pull_stream.log();
    let logged = false;
    
    consoleStub.callsFake(() => {
      if (!logged) {
        logged = true;
        assert.strictEqual(consoleStub.callCount, 1);
        assert.deepStrictEqual(consoleStub.getCall(0).args, ['test']);
        done();
      }
    });
    
    pull_stream(source, sink);
  });
});
