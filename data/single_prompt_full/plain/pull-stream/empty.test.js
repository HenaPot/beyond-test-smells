const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.empty', () => {
  it('should be a function', () => {
    assert.strictEqual(typeof pull_stream.empty, 'function');
  });

  it('should return a function (source)', () => {
    const source = pull_stream.empty();
    assert.strictEqual(typeof source, 'function');
  });

  it('should immediately call callback with end signal (true)', (done) => {
    const source = pull_stream.empty();
    
    source(null, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle abort signal by still ending the stream', (done) => {
    const source = pull_stream.empty();
    
    source(true, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should not provide any data', (done) => {
    const source = pull_stream.empty();
    let count = 0;
    
    source(null, (end, data) => {
      count++;
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      
      // Verify callback is only called once
      setTimeout(() => {
        assert.strictEqual(count, 1);
        done();
      }, 10);
    });
  });
});
