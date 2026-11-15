const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.count', function() {
  it('should count up to max when max is provided', function(done) {
    const max = 5;
    const source = pull_stream.count(max);
    const values = [];
    
    function readNext() {
      source(null, function(end, value) {
        if (end === true) {
          assert.deepStrictEqual(values, [0, 1, 2, 3, 4]);
          done();
        } else if (!end) {
          values.push(value);
          readNext();
        }
      });
    }
    
    readNext();
  });

  it('should count indefinitely when no max is provided', function(done) {
    const source = pull_stream.count();
    let count = 0;
    
    function readNext() {
      source(null, function(end, value) {
        if (end) {
          assert.fail('Should not end without max');
        } else {
          assert.strictEqual(value, count++);
          if (count < 100) {
            readNext();
          } else {
            done();
          }
        }
      });
    }
    
    readNext();
  });

  it('should end immediately when max is 0', function(done) {
    const source = pull_stream.count(0);
    source(null, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should end immediately when max is negative', function(done) {
    const source = pull_stream.count(-5);
    source(null, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should handle end signal', function(done) {
    const source = pull_stream.count(10);
    source(true, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should not throw when called without callback', function() {
    const source = pull_stream.count();
    assert.doesNotThrow(() => {
      source(null, null);
      source(true, null);
    });
  });

  it('should maintain count between calls', function(done) {
    const source = pull_stream.count(3);
    const results = [];
    
    source(null, function(end, value) {
      assert.strictEqual(value, 0);
      results.push(value);
      
      source(null, function(end, value) {
        assert.strictEqual(value, 1);
        results.push(value);
        
        source(null, function(end, value) {
          assert.strictEqual(end, true);
          assert.deepStrictEqual(results, [0, 1]);
          done();
        });
      });
    });
  });
});
