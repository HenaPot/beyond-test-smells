const assert = require('assert');
const pull_stream = require('pull-stream');
const drain = pull_stream.drain;

describe('pull-stream.drain', () => {
  it('should drain all data from a simple source', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const result = [];
    
    pull_stream(
      source,
      drain((data) => {
        result.push(data);
      }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3]);
        done();
      })
    );
  });

  it('should stop when op returns false', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const result = [];
    
    pull_stream(
      source,
      drain((data) => {
        result.push(data);
        return data < 2; // stop after second item
      }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2]);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    const source = pull_stream.values([]);
    const result = [];
    
    pull_stream(
      source,
      drain((data) => {
        result.push(data);
      }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle async source', (done) => {
    const source = (abort, cb) => {
      setTimeout(() => {
        if (abort) return cb(abort);
        cb(null, 42);
      }, 10);
    };
    
    pull_stream(
      source,
      drain((data) => {
        assert.strictEqual(data, 42);
      }, done)
    );
  });

  it('should abort properly', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const result = [];
    const sink = drain((data) => {
      result.push(data);
      if (data === 2) {
        sink.abort();
      }
    }, (err) => {
      assert(err);
      assert.deepStrictEqual(result, [1, 2]);
      done();
    });
    
    pull_stream(source, sink);
  });

  it('should handle error from source', (done) => {
    const error = new Error('test error');
    const source = (abort, cb) => cb(error);
    
    pull_stream(
      source,
      drain(null, (err) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should warn when no done callback provided with error', () => {
    const error = new Error('test error');
    const source = (abort, cb) => cb(error);
    
    // Mock console.warn to test the warning
    const originalWarn = console.warn;
    let warningMessage = null;
    console.warn = (msg) => { warningMessage = msg; };
    
    assert.throws(() => {
      pull_stream(source, drain());
    }, error);
    
    assert(warningMessage instanceof Error);
    assert.match(warningMessage.message, /no done callback supplied/);
    
    // Restore console.warn
    console.warn = originalWarn;
  });

  it('should handle abort with callback', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const sink = drain();
    
    pull_stream(source, sink);
    
    sink.abort(new Error('aborted'), (err) => {
      assert.strictEqual(err.message, 'aborted');
      done();
    });
  });
});
