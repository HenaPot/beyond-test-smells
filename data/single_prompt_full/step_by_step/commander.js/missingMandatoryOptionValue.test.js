const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.missingMandatoryOptionValue', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should throw error with correct message and code for valid option', function() {
    const option = { flags: '--required <value>' };
    
    try {
      command.missingMandatoryOptionValue(option);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, `error: required option '${option.flags}' not specified`);
      assert.strictEqual(err.code, 'commander.missingMandatoryOptionValue');
    }
  });

  it('should handle different flag formats', function() {
    const flagVariations = [
      '-r, --required <value>',
      '--required',
      '-r <value>'
    ];

    flagVariations.forEach(flags => {
      const option = { flags };
      try {
        command.missingMandatoryOptionValue(option);
        assert.fail('Expected error to be thrown');
      } catch (err) {
        assert.strictEqual(err.message, `error: required option '${flags}' not specified`);
        assert.strictEqual(err.code, 'commander.missingMandatoryOptionValue');
      }
    });
  });

  it('should throw TypeError when option has no flags property', function() {
    const option = {};
    assert.throws(
      () => command.missingMandatoryOptionValue(option),
      {
        name: 'TypeError',
        message: /Cannot read propert(y|ies) 'flags'/
      }
    );
  });

  it('should throw TypeError when option is undefined', function() {
    assert.throws(
      () => command.missingMandatoryOptionValue(),
      {
        name: 'TypeError',
        message: /Cannot read propert(y|ies) 'flags'/
      }
    );
  });

  it('should throw TypeError when option is null', function() {
    assert.throws(
      () => command.missingMandatoryOptionValue(null),
      {
        name: 'TypeError',
        message: /Cannot read propert(y|ies) 'flags'/
      }
    );
  });
});
