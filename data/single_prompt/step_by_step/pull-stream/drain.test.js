const assert = require('assert');
const pull_stream = require('pull-stream');
const drain = pull_stream.drain;

describe('pull-stream.drain', () => {
  it('should consume all data from a stream', (done) => {
    const input = [1, 2, 3];
    const output = [];
    
    pull_stream(
      pull_stream.values(input),
      drain((data) => {
        output.push(data);
        return true;
      }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(output, input);
        done();
      })
    );
  });

  it('should stop when op returns false', (done) => {
    const input = [1, 2, 3];
    const output = [];
    
    pull_stream(
      pull_stream.values(input),
      drain((data) => {
        output.push(data);
        return data < 2; // stop after second item
      }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(output, [1, 2]);
        done();
      })
    );
  });

  it('should handle errors', (done) => {
    const error = new Error('test error');
    
    pull_stream(
      pull_stream.error(error),
      drain(() => {}, (err) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should warn and throw when no done callback is provided and stream errors', (done) => {
    const error = new Error('test error');
    const originalWarn = console.warn;
    let warned = false;
    
    console.warn = (msg) => {
      warned = true;
      assert.match(msg.message, /no done callback supplied/);
    };
    
    try {
      pull_stream(
        pull_stream.error(error),
        drain(() => {})
      );
    } catch (err) {
      assert.strictEqual(err, error);
      assert(warned, 'should have warned about missing done callback');
      console.warn = originalWarn;
      done();
    }
  });

  it('should support aborting the stream', (done) => {
    const input = [1, 2, 3];
    const output = [];
    const abortError = new Error('aborted');
    
    const sink = drain((data) => {
      output.push(data);
      if (data === 2) {
        sink.abort(abortError);
      }
      return true;
    }, (err) => {
      assert.strictEqual(err, abortError);
      assert.deepStrictEqual(output, [1, 2]);
      done();
    });
    
    pull_stream(
      pull_stream.values(input),
      sink
    );
  });

  it('should handle empty streams', (done) => {
    pull_stream(
      pull_stream.values([]),
      drain(() => {}, (err) => {
        assert.ifError(err);
        done();
      })
    );
  });

  it('should handle async streams', (done) => {
    const input = [1, 2, 3];
    const output = [];
    
    // Create an async source
    function asyncSource() {
      let i = 0;
      return function (end, cb) {
        setTimeout(() => {
          if (end) return cb(end);
          if (i >= input.length) return cb(true);
          cb(null, input[i++]);
        }, 1);
      }
    }
    
    pull_stream(
      asyncSource(),
      drain((data) => {
        output.push(data);
        return true;
      }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(output, input);
        done();
      })
    );
  });
});
