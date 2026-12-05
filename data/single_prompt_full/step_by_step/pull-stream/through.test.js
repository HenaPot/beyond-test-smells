const assert = require('assert');
const pull_stream = require('pull-stream');
const through = pull_stream.through;

describe('pull-stream.through', () => {
  it('should process each data chunk with the op function', (done) => {
    const processed = [];
    const op = (data) => processed.push(data * 2);
    
    const stream = through(op);
    const source = (end, cb) => {
      if (end) return cb(end);
      process.nextTick(() => cb(null, 1));
    };
    
    const read = stream(source);
    
    read(null, (end, data) => {
      assert.equal(end, null);
      assert.equal(data, 1);
      assert.deepEqual(processed, [2]);
      done();
    });
  });

  it('should call onEnd exactly once when stream ends', (done) => {
    let endCalled = 0;
    const onEnd = () => endCalled++;
    
    const stream = through(null, onEnd);
    const source = (end, cb) => {
      if (end) return cb(end);
      process.nextTick(() => cb(true)); // end stream
    };
    
    const read = stream(source);
    
    read(null, (end, data) => {
      assert.equal(end, true);
      assert.equal(data, undefined);
      assert.equal(endCalled, 1);
      
      // Verify it's not called again
      read(true, () => {
        assert.equal(endCalled, 1);
        done();
      });
    });
  });

  it('should propagate errors and call onEnd with the error', (done) => {
    const testError = new Error('test error');
    let receivedError = null;
    
    const onEnd = (err) => receivedError = err;
    const stream = through(null, onEnd);
    
    const source = (end, cb) => {
      if (end) return cb(end);
      process.nextTick(() => cb(testError));
    };
    
    const read = stream(source);
    
    read(null, (end, data) => {
      assert.equal(end, testError);
      assert.equal(data, undefined);
      assert.equal(receivedError, testError);
      done();
    });
  });

  it('should work without op or onEnd functions', (done) => {
    const stream = through();
    const source = (end, cb) => {
      if (end) return cb(end);
      process.nextTick(() => cb(null, 'data'));
    };
    
    const read = stream(source);
    
    read(null, (end, data) => {
      assert.equal(end, null);
      assert.equal(data, 'data');
      done();
    });
  });

  it('should handle multiple data chunks correctly', (done) => {
    const processed = [];
    const op = (data) => processed.push(data);
    
    const stream = through(op);
    let count = 0;
    const source = (end, cb) => {
      if (end) return cb(end);
      process.nextTick(() => cb(null, ++count > 3 ? true : count));
    };
    
    const read = stream(source);
    const results = [];
    
    (function next() {
      read(null, (end, data) => {
        if (end === true) {
          assert.deepEqual(processed, [1, 2, 3]);
          assert.deepEqual(results, [1, 2, 3]);
          done();
        } else {
          results.push(data);
          next();
        }
      });
    })();
  });
});
