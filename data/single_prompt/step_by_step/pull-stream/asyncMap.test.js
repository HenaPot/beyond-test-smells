const assert = require('assert');
const pull_stream = require('pull-stream');
const { asyncMap } = pull_stream;
const { drain, collect, values } = pull_stream;

describe('asyncMap', () => {
  it('should map values with async function', (done) => {
    const source = values([1, 2, 3]);
    const mapper = (x, cb) => process.nextTick(() => cb(null, x * 2));
    
    pull_stream(
      source,
      asyncMap(mapper),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
    );
  });

  it('should handle empty source', (done) => {
    const source = values([]);
    const mapper = (x, cb) => process.nextTick(() => cb(null, x * 2));
    
    pull_stream(
      source,
      asyncMap(mapper),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should propagate mapper errors', (done) => {
    const source = values([1, 2, 3]);
    const mapper = (x, cb) => process.nextTick(() => cb(new Error('mapper fail')));
    
    pull_stream(
      source,
      asyncMap(mapper),
      drain(null, (err) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'mapper fail');
        done();
      })
    );
  });

  it('should handle immediate abort', (done) => {
    const source = values([1, 2, 3]);
    const mapper = (x, cb) => process.nextTick(() => cb(null, x * 2));
    const abortError = new Error('aborted');
    
    pull_stream(
      source,
      asyncMap(mapper),
      drain(null, (err) => {
        assert.strictEqual(err, abortError);
        done();
      })
    )(abortError, () => {}); // immediate abort
  });

  it('should handle abort during mapping', (done) => {
    const source = values([1, 2, 3]);
    const abortError = new Error('aborted');
    let mapperCb;
    
    // Mapper that doesn't complete until we tell it to
    const mapper = (x, cb) => {
      mapperCb = () => cb(null, x * 2);
    };
    
    const stream = pull_stream(
      source,
      asyncMap(mapper),
      drain(null, (err) => {
        assert.strictEqual(err, abortError);
        done();
      })
    );
    
    // Start the stream
    stream(null, () => {
      // Trigger abort after first mapping starts
      stream(abortError, () => {});
      
      // Complete the mapping after abort
      process.nextTick(mapperCb);
    });
  });

  it('should handle source read errors', (done) => {
    const readError = new Error('source error');
    const failingSource = (abort, cb) => {
      process.nextTick(() => cb(readError));
    };
    const mapper = (x, cb) => process.nextTick(() => cb(null, x));
    
    pull_stream(
      failingSource,
      asyncMap(mapper),
      drain(null, (err) => {
        assert.strictEqual(err, readError);
        done();
      })
    );
  });

  it('should handle synchronous mapper throws', (done) => {
    const source = values([1]);
    const mapper = () => { throw new Error('sync throw'); };
    
    pull_stream(
      source,
      asyncMap(mapper),
      drain(null, (err) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'sync throw');
        done();
      })
    );
  });

  it('should maintain single in-flight operation', (done) => {
    const source = values([1, 2, 3]);
    let inflight = 0;
    let maxInflight = 0;
    
    const mapper = (x, cb) => {
      inflight++;
      maxInflight = Math.max(maxInflight, inflight);
      process.nextTick(() => {
        inflight--;
        cb(null, x);
      });
    };
    
    pull_stream(
      source,
      asyncMap(mapper),
      drain(null, (err) => {
        assert.ifError(err);
        assert.strictEqual(maxInflight, 1, 'should not have parallel operations');
        done();
      })
    );
  });
});
