// Importing necessary modules
const assert = require('assert');
const through = require('/UT/dataset/pull-stream/throughs/through.js');

describe('through', function() {

  // Test for proper handling when no operation or onEnd is provided
  it('should handle read operations without op and onEnd', function(done) {
    const fn = through();
    const read = fn((end, cb) => {
      if (end) cb(end);
      else cb(null, 'data');
    });

    read(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, 'data');
      done();
    });
  });

  // Test with operation function
  it('should execute op function correctly', function(done) {
    let opCalled = false;
    const op = (data) => {
      opCalled = true;
      assert.strictEqual(data, 'data');
    };
    const fn = through(op);
    const read = fn((end, cb) => {
      cb(null, 'data');
    });

    read(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, 'data');
      assert.strictEqual(opCalled, true);
      done();
    });
  });

  // Test with end signal
  it('should handle end signal properly', function(done) {
    const fn = through();
    const read = fn((end, cb) => {
      cb(true);
    });

    read(true, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  // Test with onEnd callback
  it('should call onEnd callback on end', function(done) {
    let onEndCalled = false;
    const onEnd = (err) => {
      onEndCalled = true;
      assert.strictEqual(err, null);
    };
    const fn = through(null, onEnd);
    const read = fn((end, cb) => {
      cb(true);
    });

    read(true, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      assert.strictEqual(onEndCalled, true);
      done();
    });
  });

  // Test with abort scenario
  it('should call onEnd with abort error', function(done) {
    let onEndCalled = false;
    const onEnd = (err) => {
      onEndCalled = true;
      assert.strictEqual(err, 'abort');
    };
    const fn = through(null, onEnd);
    const read = fn((end, cb) => {
      cb('abort');
    });

    read('abort', (end, data) => {
      assert.strictEqual(end, 'abort');
      assert.strictEqual(data, undefined);
      assert.strictEqual(onEndCalled, true);
      done();
    });
  });

  // Edge case test: Null op function
  it('should not throw with a null op function', function(done) {
    const fn = through(null);
    const read = fn((end, cb) => {
      cb(null, 'data');
    });

    read(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, 'data');
      done();
    });
  });

  // Edge case test: Null onEnd function
  it('should handle null onEnd function gracefully', function(done) {
    const fn = through(null, null);
    const read = fn((end, cb) => {
      cb(null, 'data');
    });

    read(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, 'data');
      done();
    });
  });

  // Test re-entrancy for once function
  it('should ensure once function is not called multiple times', function(done) {
    let onEndCalled = 0;
    const onEnd = () => {
      onEndCalled++;
    };
    const fn = through(null, onEnd);
    const read = fn((end, cb) => {
      cb(true);
    });

    read(true, () => {
      assert.strictEqual(onEndCalled, 1);
      done();
    });
  });
});