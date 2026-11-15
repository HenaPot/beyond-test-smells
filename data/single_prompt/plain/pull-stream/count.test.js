const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.count', function() {
  it('should count from 0 to Infinity by default', function(done) {
    const counter = pull_stream.count();
    const expectedValues = [0, 1, 2, 3, 4];
    let index = 0;

    function testNextValue() {
      counter(null, function(end, value) {
        if (end === true) {
          assert.fail('Stream should not end by default');
        }
        if (end) {
          return done(end);
        }

        assert.strictEqual(value, expectedValues[index]);
        index++;

        if (index < expectedValues.length) {
          testNextValue();
        } else {
          done();
        }
      });
    }

    testNextValue();
  });

  it('should count from 0 to specified max value', function(done) {
    const max = 5;
    const counter = pull_stream.count(max);
    const expectedValues = [0, 1, 2, 3, 4, 5];
    let index = 0;

    function testNextValue() {
      counter(null, function(end, value) {
        if (end === true && index === expectedValues.length) {
          return done(); // Expected end
        }
        if (end) {
          return done(end || new Error('Unexpected end'));
        }

        assert.strictEqual(value, expectedValues[index]);
        index++;

        if (index <= expectedValues.length) {
          testNextValue();
        }
      });
    }

    testNextValue();
  });

  it('should end when reaching max value', function(done) {
    const max = 2;
    const counter = pull_stream.count(max);
    const expectedValues = [0, 1, 2];
    let index = 0;

    function testNextValue() {
      counter(null, function(end, value) {
        if (end === true && index === expectedValues.length) {
          return done(); // Expected end
        }
        if (end) {
          return done(end || new Error('Unexpected end'));
        }

        assert.strictEqual(value, expectedValues[index]);
        index++;

        testNextValue();
      });
    }

    testNextValue();
  });

  it('should handle end signal', function(done) {
    const counter = pull_stream.count();
    let gotEnd = false;

    counter(true, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      gotEnd = true;
    });

    counter(null, function(end, value) {
      assert.strictEqual(gotEnd, true, 'Should have received end signal');
      assert.strictEqual(end, true, 'Subsequent calls after end should return end=true');
      done();
    });
  });

  it('should work with max=0', function(done) {
    const counter = pull_stream.count(0);
    
    counter(null, function(end, value) {
      assert.strictEqual(value, 0);
      
      counter(null, function(end, value) {
        assert.strictEqual(end, true);
        done();
      });
    });
  });
});
