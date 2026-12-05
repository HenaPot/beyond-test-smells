const assert = require('assert');
const pull = require('pull-stream');
const { onEnd } = require('pull-stream');

describe('pull-stream.onEnd', () => {
  it('should call done when stream ends successfully', (done) => {
    const stream = pull.values([1, 2, 3]);
    const sink = onEnd(() => done());
    
    pull(stream, sink);
  });

  it('should call done with error when stream errors', (done) => {
    const error = new Error('test error');
    const stream = pull(
      pull.values([1, 2, 3]),
      pull.asyncMap((data, cb) => cb(error))
    );
    
    const sink = onEnd((err) => {
      assert.strictEqual(err, error);
      done();
    });
    
    pull(stream, sink);
  });

  it('should handle empty streams', (done) => {
    const stream = pull.values([]);
    const sink = onEnd(() => done());
    
    pull(stream, sink);
  });

  it('should not throw when no done callback provided', () => {
    const stream = pull.values([1, 2, 3]);
    const sink = onEnd(); // no callback
    
    assert.doesNotThrow(() => {
      pull(stream, sink);
    });
  });

  it('should work with async streams', (done) => {
    const stream = pull(
      pull.values([1, 2, 3]),
      pull.asyncMap((data, cb) => setTimeout(() => cb(null, data), 10))
    );
    
    const sink = onEnd(() => done());
    
    pull(stream, sink);
  });

  it('should immediately complete if source ends synchronously', (done) => {
    let ended = false;
    const stream = pull(
      pull.values([]),
      pull.drain(null, () => { ended = true; })
    );
    
    const sink = onEnd(() => {
      assert(ended, 'should wait for source to end');
      done();
    });
    
    pull(stream, sink);
  });
});
