const assert = require('assert');
const sinon = require('sinon');
const fs_extra = require('fs-extra');

describe('fs_extra.move', function() {
  let moveStub;

  beforeEach(function() {
    // Stub the actual move function to control its behavior
    moveStub = sinon.stub(fs_extra, 'move');
  });

  afterEach(function() {
    // Restore the original function after each test
    moveStub.restore();
  });

  it('should work in promise style when no callback provided', function(done) {
    const testResult = 'moved successfully';
    moveStub.resolves(testResult);

    fs_extra.move('source', 'dest')
      .then(result => {
        assert.strictEqual(result, testResult);
        assert.strictEqual(moveStub.calledWith('source', 'dest'), true);
        done();
      })
      .catch(done);
  });

  it('should work in callback style when callback provided', function(done) {
    const testResult = 'moved successfully';
    moveStub.resolves(testResult);

    fs_extra.move('source', 'dest', (err, result) => {
      try {
        assert.strictEqual(err, null);
        assert.strictEqual(result, testResult);
        assert.strictEqual(moveStub.calledWith('source', 'dest'), true);
        done();
      } catch (assertErr) {
        done(assertErr);
      }
    });
  });

  it('should propagate errors in promise style', function(done) {
    const testError = new Error('move failed');
    moveStub.rejects(testError);

    fs_extra.move('source', 'dest')
      .then(() => done(new Error('Should have rejected')))
      .catch(err => {
        assert.strictEqual(err, testError);
        done();
      });
  });

  it('should propagate errors in callback style', function(done) {
    const testError = new Error('move failed');
    moveStub.rejects(testError);

    fs_extra.move('source', 'dest', (err, result) => {
      try {
        assert.strictEqual(err, testError);
        assert.strictEqual(result, undefined);
        done();
      } catch (assertErr) {
        done(assertErr);
      }
    });
  });

  it('should throw when no arguments provided', function() {
    assert.throws(() => fs_extra.move(), {
      name: 'Error',
      message: /src and dest required/
    });
  });

  it('should handle wrong argument types', function() {
    assert.throws(() => fs_extra.move(123, {}), {
      name: 'Error',
      message: /src and dest must be strings/
    });
  });
});
