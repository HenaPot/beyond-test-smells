// Import necessary modules
const assert = require('assert');
const drain = require('/UT/dataset/pull-stream/sinks/drain.js');

describe('drain function', function() {
  let mockRead;

  beforeEach(() => {
    mockRead = (abort, cb) => {
      if (abort) return cb(abort);
      cb(null, 'data');
    };
  });

  it('should execute "op" on data', function(done) {
    let opCalled = false;
    const op = (data) => {
      opCalled = true;
      return data === 'data';
    };
    const sink = drain(op, (err) => {
      assert.strictEqual(err, null);
      assert.strictEqual(opCalled, true);
      done();
    });
    sink(mockRead);
  });

  it('should execute "done" callback when stream ends', function(done) {
    const sink = drain(null, (err) => {
      assert.strictEqual(err, null);
      done();
    });
    sink(mockRead);
  });

  it('should handle abort with error', function(done) {
    const sink = drain(null, (err) => {
      assert.strictEqual(err instanceof Error, true);
      done();
    });
    sink.abort(new Error('abort error'));
    sink(mockRead);
  });

  it('should handle abort without error', function(done) {
    const sink = drain(null, (err) => {
      assert.strictEqual(err, null);
      done();
    });
    sink.abort();
    sink(mockRead);
  });

  it('should throw error if no done callback and error occurs', function() {
    const sink = drain();
    assert.throws(() => {
      sink.abort(new Error('some error'));
      sink(mockRead);
    }, /some error/);
  });

  it('should handle immediate sync read', function(done) {
    let syncRead = (abort, cb) => {
      cb(null, 'data');
      cb(true);
    };
    const sink = drain(null, (err) => {
      assert.strictEqual(err, null);
      done();
    });
    sink(syncRead);
  });

  it('should handle invalid read operation', function(done) {
    const invalidRead = (abort, cb) => cb('invalid operation');
    const sink = drain(null, (err) => {
      assert.strictEqual(err, 'invalid operation');
      done();
    });
    sink(invalidRead);
  });

  it('should handle error in operation', function(done) {
    const op = (data) => {
      throw new Error('operation error');
    };
    const sink = drain(op, (err) => {
      assert.strictEqual(err.message, 'operation error');
      done();
    });
    sink(mockRead);
  });

  it('should not proceed if op returns false', function(done) {
    let opCalls = 0;
    const op = (data) => {
      opCalls++;
      return false;
    };
    const sink = drain(op, (err) => {
      assert.strictEqual(err, null);
      assert.strictEqual(opCalls, 1);
      done();
    });
    sink(mockRead);
  });
});