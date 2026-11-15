// Import necessary modules
const assert = require('assert');
const sinon = require('sinon');
const yosay = require('yosay'); // Assuming yosay is available and imported for use

// Import the module to be tested
const exitFunction = require('/UT/dataset/yo/lib/routes/exit');

describe('Exit Function', function() {
  let consoleLogStub;

  beforeEach(function() {
    // Stub console.log to prevent actual logging during tests
    consoleLogStub = sinon.stub(console, 'log');
  });

  afterEach(function() {
    // Restore console.log to its original state
    consoleLogStub.restore();
  });

  it('should execute without error and log the correct message', async function() {
    // Call the async function directly
    await exitFunction();

    // Calculate expected log output
    const PADDING = 5;
    const url = 'http://yeoman.io';
    const maxLength = url.length + PADDING;
    const newLine = ' '.repeat(maxLength);

    const expectedLogMessage = yosay(
      'Bye from us!' +
      newLine +
      'Chat soon.' +
      newLine +
      'Yeoman team ' + url,
      { maxLength }
    );

    // Assert that console.log was called with the expected message
    assert(consoleLogStub.calledOnce, 'console.log was not called exactly once');
    assert.strictEqual(consoleLogStub.firstCall.args[0], expectedLogMessage, 'Logged message does not match expected output');
  });

  it('should handle unexpected scenarios (e.g., yosay error)', async function() {
    // Simulate an error from yosay to test error handling
    const yosayStub = sinon.stub(yosay, 'default').throws(new Error('Test Error'));

    try {
      await exitFunction();
    } catch (error) {
      assert.strictEqual(error.message, 'Test Error', 'Error message does not match expected value');
    } finally {
      yosayStub.restore();
    }
  });

  // Edge case tests (though the given function has limited inputs, we'll simulate scenarios)
  it('should handle extremely long URLs gracefully', async function() {
    const longUrl = 'http://' + 'a'.repeat(1000) + '.io';

    // Stubbing the url within the module to use the longUrl
    const urlBackup = exitFunction.__get__('url');
    exitFunction.__set__('url', longUrl);

    await exitFunction();

    // Calculate expected log output with long URL
    const PADDING = 5;
    const maxLength = longUrl.length + PADDING;
    const newLine = ' '.repeat(maxLength);

    const expectedLogMessage = yosay(
      'Bye from us!' +
      newLine +
      'Chat soon.' +
      newLine +
      'Yeoman team ' + longUrl,
      { maxLength }
    );

    assert(consoleLogStub.calledOnce, 'console.log was not called exactly once');
    assert.strictEqual(consoleLogStub.firstCall.args[0], expectedLogMessage, 'Logged message does not match expected output for long URL');

    // Restore the original url
    exitFunction.__set__('url', urlBackup);
  });

  // Test for potential DoS through excessive padding
  it('should handle extreme padding values without error', async function() {
    const originalPadding = 5;
    const extremePadding = 10000;

    // Stub PADDING directly if possible in the module context
    const paddingBackup = exitFunction.__get__('PADDING');
    exitFunction.__set__('PADDING', extremePadding);

    await exitFunction();

    // Ensure it didn't throw and logged something
    assert(consoleLogStub.calledOnce, 'console.log was not called exactly once');

    // Restore PADDING to original
    exitFunction.__set__('PADDING', paddingBackup);
  });
});