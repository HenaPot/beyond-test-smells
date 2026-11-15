const assert = require('assert');
const pull_stream = require('pull-stream');
const sinon = require('sinon');
const { Readable } = require('stream');

describe('pull_stream.log', () => {
  let consoleStub;

  beforeEach(() => {
    // Stub console.log to track calls
    consoleStub = sinon.stub(console, 'log');
  });

  afterEach(() => {
    // Restore the original console.log
    consoleStub.restore();
  });

  it('should log each data item from the pull-stream', (done) => {
    const testData = [1, 2, 3, 'test', { key: 'value' }];
    
    pull_stream(
      pull_stream.values(testData),
      pull_stream.log(),
      pull_stream.onEnd((err) => {
        try {
          assert.ifError(err);
          
          // Verify console.log was called for each item
          assert.strictEqual(consoleStub.callCount, testData.length);
          
          // Verify each logged value matches input data
          testData.forEach((item, index) => {
            assert.deepStrictEqual(consoleStub.args[index][0], item);
          });
          
          done();
        } catch (err) {
          done(err);
        }
      })
    );
  });

  it('should call done callback when stream ends', (done) => {
    const doneSpy = sinon.spy();
    
    pull_stream(
      pull_stream.values([1, 2, 3]),
      pull_stream.log(doneSpy),
      pull_stream.onEnd((err) => {
        try {
          assert.ifError(err);
          assert.ok(doneSpy.calledOnce);
          done();
        } catch (err) {
          done(err);
        }
      })
    );
  });

  it('should pass through errors to done callback', (done) => {
    const error = new Error('Test error');
    const doneSpy = sinon.spy();
    
    pull_stream(
      pull_stream.values([1, 2, 3]),
      pull_stream.through(null, function (err) {
        this.sink(err); // propagate error
      }),
      pull_stream.log(doneSpy),
      pull_stream.onEnd((err) => {
        try {
          assert.strictEqual(err, error);
          assert.ok(doneSpy.calledOnceWith(error));
          done();
        } catch (err) {
          done(err);
        }
      }),
      // Inject an error
      pull_stream.through(function () {
        this.sink(error);
      })
    );
  });

  it('should handle empty streams', (done) => {
    pull_stream(
      pull_stream.values([]),
      pull_stream.log(),
      pull_stream.onEnd((err) => {
        try {
          assert.ifError(err);
          assert.strictEqual(consoleStub.callCount, 0);
          done();
        } catch (err) {
          done(err);
        }
      })
    );
  });
});
