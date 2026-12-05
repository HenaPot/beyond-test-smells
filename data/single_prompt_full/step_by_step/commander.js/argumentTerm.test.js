const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.argumentTerm', function() {
  it('should return the name from argument.name()', function() {
    const help = new Help();
    const argument = {
      name: () => 'filename'
    };
    assert.strictEqual(help.argumentTerm(argument), 'filename');
  });

  it('should return non-string value if name() returns it', function() {
    const help = new Help();
    const argument = {
      name: () => 123
    };
    assert.strictEqual(help.argumentTerm(argument), 123);
  });

  it('should throw when argument is null', function() {
    const help = new Help();
    assert.throws(
      () => help.argumentTerm(null),
      /^TypeError: argument\.name is not a function$/
    );
  });

  it('should throw when argument is undefined', function() {
    const help = new Help();
    assert.throws(
      () => help.argumentTerm(undefined),
      /^TypeError: argument\.name is not a function$/
    );
  });

  it('should throw when argument lacks name method', function() {
    const help = new Help();
    const argument = {};
    assert.throws(
      () => help.argumentTerm(argument),
      /^TypeError: argument\.name is not a function$/
    );
  });
});
