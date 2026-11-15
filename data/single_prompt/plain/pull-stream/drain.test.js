const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.drain', () => {
  it('should process all values in the stream when no abort is called', (done) => {
    const values = [1, 2, 3];
    const processed = [];
    
    const source = pull_stream.values(values);
    const sink = pull_stream.drain((value) => {
      processed.push(value);
    }, (err) => {
      assert.ifError(err);
      assert.deepStrictEqual(processed, values);
      done();
    });
    
    pull_stream(source, sink);
  });

  it('should stop processing when op returns false', (done) => {
    const values = [1, 2, 3, 4, 5];
    const processed = [];
    
    const source = pull_stream.values(values);
    const sink = pull_stream.drain((value) => {
      processed.push(value);
      return value < 3; // stop after 3
    }, (err) => {
      assert.ifError(err);
      assert.deepStrictEqual(processed, [1, 2, 3]);
      done();
    });
    
    pull_stream(source, sink);
  });

  it('should handle empty streams', (done) => {
    const processed = [];
    
    const source = pull_stream.values([]);
    const sink = pull_stream.drain((value) => {
      processed.push(value);
    }, (err) => {
      assert.ifError(err);
      assert.deepStrictEqual(processed, []);
      done();
    });
    
    pull_stream(source, sink);
  });

  it('should call done with error when stream errors', (done) => {
    const error = new Error('test error');
    const source = (abort, cb) => {
      cb(error);
    };
    
    const sink = pull_stream.drain(() => {}, (err) => {
      assert.strictEqual(err, error);
      done();
    });
    
    pull_stream(source, sink);
  });

  it('should handle abort during processing', (done) => {
    const values = [1, 2, 3, 4, 5];
    const processed = [];
    
    const source = pull_stream.values(values);
    const sink = pull_stream.drain((value) => {
      processed.push(value);
      if (value === 3) {
        sink.abort();
      }
    }, (err) => {
      assert.strictEqual(err, true);
      assert.deepStrictEqual(processed, [1, 2, 3]);
      done();
    });
    
    pull_stream(source, sink);
  });

  it('should throw when stream errors and no done callback provided', (done) => {
    const error = new Error('test error');
    const source = (abort, cb) => {
      cb(error);
    };
    
    const sink = pull_stream.drain(() => {});
    
    try {
      pull_stream(source, sink);
      assert.fail('Should have thrown');
    } catch (err) {
      assert.strictEqual(err, error);
      done();
    }
  });

  it('should support abort with callback', (done) => {
    const values = [1, 2, 3];
    const processed = [];
    
    const source = pull_stream.values(values);
    const sink = pull_stream.drain((value) => {
      processed.push(value);
    });
    
    sink.abort(null, (err) => {
      assert.ifError(err);
      assert.deepStrictEqual(processed, []);
      done();
    });
    
    pull_stream(source, sink);
  });
});
