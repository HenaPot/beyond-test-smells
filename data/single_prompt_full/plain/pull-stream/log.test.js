const assert = require('assert');
const { describe, it } = require('mocha');
const pull = require('pull-stream');
const log = require('pull-stream').log;

describe('pull-stream.log', () => {
  it('should log each data item to console', (done) => {
    // Mock console.log to verify calls
    const originalLog = console.log;
    const loggedItems = [];
    console.log = (data) => loggedItems.push(data);

    const testData = [1, 'two', { three: 3 }];

    pull(
      pull.values(testData),
      log(() => {
        // Restore console.log
        console.log = originalLog;

        try {
          // Verify all items were logged
          assert.deepStrictEqual(loggedItems, testData);
          done();
        } catch (err) {
          done(err);
        }
      })
    );
  });

  it('should call the done callback when stream ends', (done) => {
    let doneCalled = false;

    pull(
      pull.values([]),
      log(() => {
        doneCalled = true;
      }),
      pull.onEnd(() => {
        try {
          assert.strictEqual(doneCalled, true);
          done();
        } catch (err) {
          done(err);
        }
      })
    );
  });

  it('should handle empty streams', (done) => {
    const originalLog = console.log;
    const loggedItems = [];
    console.log = (data) => loggedItems.push(data);

    pull(
      pull.values([]),
      log(() => {
        console.log = originalLog;
        try {
          assert.strictEqual(loggedItems.length, 0);
          done();
        } catch (err) {
          done(err);
        }
      })
    );
  });
});
