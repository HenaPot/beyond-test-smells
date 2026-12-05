const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.empty', () => {
  it('should immediately end the stream on first call', (done) => {
    const source = pull_stream.empty();
    
    source(null, (end, data) => {
      assert.strictEqual(end, true, 'should end with true');
      assert.strictEqual(data, undefined, 'should not provide any data');
      done();
    });
  });

  it('should handle abort by ending', (done) => {
    const source = pull_stream.empty();
    
    source(true, (end, data) => {
      assert.strictEqual(end, true, 'should end with true on abort');
      assert.strictEqual(data, undefined, 'should not provide any data on abort');
      done();
    });
  });

  it('should keep ending on subsequent calls', (done) => {
    const source = pull_stream.empty();
    let callCount = 0;
    
    function testCallback(end, data) {
      callCount++;
      assert.strictEqual(end, true, 'should end with true');
      assert.strictEqual(data, undefined, 'should not provide any data');
      
      if (callCount === 1) {
        // Make second call
        source(null, testCallback);
      } else if (callCount === 2) {
        done();
      }
    }
    
    source(null, testCallback);
  });

  it('should never provide data', (done) => {
    const source = pull_stream.empty();
    let gotData = false;
    
    // This is just extra protection - the other tests already check this
    source(null, (end, data) => {
      if (data !== undefined) {
        gotData = true;
      }
    });
    
    setTimeout(() => {
      assert.strictEqual(gotData, false, 'should never receive data');
      done();
    }, 10);
  });
});
