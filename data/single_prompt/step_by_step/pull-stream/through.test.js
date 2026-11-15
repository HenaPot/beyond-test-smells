const assert = require('assert');
const pull_stream = require('pull-stream');
const through = pull_stream.through;

describe('pull-stream.through', () => {
  it('should call op on each data chunk and pass through data', (done) => {
    const input = [1, 2, 3];
    const output = [];
    const ops = [];
    
    const op = (data) => ops.push(data * 2);
    const read = pull_stream.values(input);
    const transform = through(op)();
    const sink = pull_stream.collect((err, data) => {
      assert.ifError(err);
      assert.deepStrictEqual(data, input);
      assert.deepStrictEqual(ops, [2, 4, 6]);
      done();
    });
    
    pull_stream(read, transform, sink);
  });

  it('should work without op function', (done) => {
    const input = ['a', 'b', 'c'];
    const read = pull_stream.values(input);
    const transform = through()();
    const sink = pull_stream.collect((err, data) => {
      assert.ifError(err);
      assert.deepStrictEqual(data, input);
      done();
    });
    
    pull_stream(read, transform, sink);
  });

  it('should call onEnd with null when aborted with true', (done) => {
    const input = [1, 2, 3];
    let endCalled = false;
    
    const onEnd = (err) => {
      assert.strictEqual(endCalled, false); // only called once
      assert.strictEqual(err, null);
      endCalled = true;
      done();
    };
    
    const read = pull_stream.values(input);
    const transform = through(null, onEnd)();
    const sink = pull_stream.drain(null, () => {
      assert.fail('should not reach normal end');
    });
    
    // Abort immediately
    pull_stream(read, transform, sink, true);
  });

  it('should call onEnd with error when aborted', (done) => {
    const input = [1, 2, 3];
    const abortErr = new Error('test abort');
    let endCalled = false;
    
    const onEnd = (err) => {
      assert.strictEqual(endCalled, false);
      assert.strictEqual(err, abortErr);
      endCalled = true;
      done();
    };
    
    const read = pull_stream.values(input);
    const transform = through(null, onEnd)();
    const sink = pull_stream.drain(null, () => {
      assert.fail('should not reach normal end');
    });
    
    // Abort with error
    pull_stream(read, transform, sink, abortErr);
  });

  it('should call onEnd once on normal end', (done) => {
    const input = [1, 2, 3];
    let endCalled = false;
    
    const onEnd = (err) => {
      assert.strictEqual(endCalled, false);
      assert.ifError(err);
      endCalled = true;
      done();
    };
    
    const read = pull_stream.values(input);
    const transform = through(null, onEnd)();
    const sink = pull_stream.collect(() => {});
    
    pull_stream(read, transform, sink);
  });

  it('should pass through errors from source', (done) => {
    const sourceErr = new Error('source error');
    const read = (end, cb) => cb(sourceErr);
    const transform = through()();
    const sink = pull_stream.collect((err) => {
      assert.strictEqual(err, sourceErr);
      done();
    });
    
    pull_stream(read, transform, sink);
  });
});
