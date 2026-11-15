const assert = require('assert');
const sinon = require('sinon');
const { describe, it, beforeEach, afterEach } = require('mocha');
const ProgressBar = require('progress');
const { run } = require('/UT/dataset/eslint/tools/fuzzer-runner.js');

// Mock implementations for dependencies
const linter = {}; // Assuming an object with necessary methods
const fuzz = sinon.stub();
const CRASH_AUTOFIX_TEST_COUNT_RATIO = 0.5;
const ESTIMATED_CRASH_AUTOFIX_PERFORMANCE_RATIO = 1;

// Temporary override module for testing
function mockRun(opts) {
  return run({ ...opts, linter, fuzz, ProgressBar });
}

describe('run', function () {
  let progressBarStub;
  
  beforeEach(() => {
    progressBarStub = sinon.createStubInstance(ProgressBar);
    sinon.stub(ProgressBar.prototype, 'tick').callsFake(progressBarStub.tick);
    sinon.stub(ProgressBar.prototype, 'render').callsFake(progressBarStub.render);
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should run with default parameters', () => {
    fuzz.onFirstCall().returns(['crash1', 'crash2']);
    fuzz.onSecondCall().returns(['autofix1', 'autofix2']);
    
    const result = mockRun();
    
    assert.deepStrictEqual(result, ['crash1', 'crash2', 'autofix1', 'autofix2']);
    assert.strictEqual(fuzz.firstCall.args[0].count, 150); // 300 * 0.5 crash tests
    assert.strictEqual(fuzz.secondCall.args[0].count, 300); // full amount autofix tests
  });

  it('should handle zero amount', () => {
    fuzz.onFirstCall().returns([]);
    fuzz.onSecondCall().returns([]);
    
    const result = mockRun({ amount: 0 });
    
    assert.deepStrictEqual(result, []);
    assert.strictEqual(fuzz.firstCall.args[0].count, 0);
    assert.strictEqual(fuzz.secondCall.args[0].count, 0);
  });

  it('should handle disabling fuzzBrokenAutofixes', () => {
    fuzz.onFirstCall().returns(['crash1']);
    fuzz.onSecondCall().returns([]);
    
    const result = mockRun({ fuzzBrokenAutofixes: false });
    
    assert.deepStrictEqual(result, ['crash1']);
    assert.strictEqual(fuzz.firstCall.args[0].count, 150); // 300 * 0.5 crash tests
    assert.strictEqual(fuzz.secondCall.args[0].count, 0); // 0 autofix tests
  });

  it('should handle negative amount', () => {
    fuzz.onFirstCall().returns([]);
    fuzz.onSecondCall().returns([]);
    
    const result = mockRun({ amount: -100 });
    
    assert.deepStrictEqual(result, []);
    assert.strictEqual(fuzz.firstCall.args[0].count, 0);
    assert.strictEqual(fuzz.secondCall.args[0].count, 0);
  });

  it('should pass progress callbacks correctly', () => {
    fuzz.onFirstCall().callsFake(({ progressCallback }) => {
      progressCallback(1);
      return [];
    });
    fuzz.onSecondCall().callsFake(({ progressCallback }) => {
      progressCallback(2);
      return [];
    });

    mockRun();

    // Ensure progress bar is updated correctly
    assert(progressBarStub.tick.calledWith(1, { elapsedErrors: 1 }));
    assert(progressBarStub.tick.calledWith(ESTIMATED_CRASH_AUTOFIX_PERFORMANCE_RATIO, { elapsedErrors: 1 }));
  });

  it('should throw an error when required dependencies are missing', () => {
    assert.throws(() => run(), {
      name: 'TypeError',
      message: /Cannot read properties of undefined/
    });
  });
});