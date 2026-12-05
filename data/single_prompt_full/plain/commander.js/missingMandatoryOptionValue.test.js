const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Command.prototype.missingMandatoryOptionValue', () => {
  let commandInstance;
  let errorSpy;

  beforeEach(() => {
    commandInstance = new commander.Command();
    errorSpy = sinon.spy(commandInstance, 'error');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should call error with correct message and options when a mandatory option is missing', () => {
    const mockOption = {
      flags: '--required <value>'
    };

    commandInstance.missingMandatoryOptionValue(mockOption);

    assert(errorSpy.calledOnce, 'error should be called once');
    assert.strictEqual(
      errorSpy.firstCall.args[0],
      "error: required option '--required <value>' not specified",
      'should have correct error message'
    );
    assert.deepStrictEqual(
      errorSpy.firstCall.args[1],
      { code: 'commander.missingMandatoryOptionValue' },
      'should have correct error options'
    );
  });

  it('should handle different option flag formats', () => {
    const mockOption = {
      flags: '-r, --required <value>'
    };

    commandInstance.missingMandatoryOptionValue(mockOption);

    assert(errorSpy.calledOnce, 'error should be called once');
    assert.strictEqual(
      errorSpy.firstCall.args[0],
      "error: required option '-r, --required <value>' not specified",
      'should handle option with both short and long flags'
    );
  });

  it('should handle option flags without angle brackets', () => {
    const mockOption = {
      flags: '--required'
    };

    commandInstance.missingMandatoryOptionValue(mockOption);

    assert(errorSpy.calledOnce, 'error should be called once');
    assert.strictEqual(
      errorSpy.firstCall.args[0],
      "error: required option '--required' not specified",
      'should handle option flags without value specifier'
    );
  });
});
