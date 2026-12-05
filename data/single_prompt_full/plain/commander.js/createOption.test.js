const assert = require('assert');
const commander = require('commander');
const { Option } = commander;

describe('commander.createOption', () => {
  it('should return an instance of Option', () => {
    const option = commander.createOption('-f, --file <file>', 'specify input file');
    assert.ok(option instanceof Option);
  });

  it('should create an option with the correct flags', () => {
    const flags = '-f, --file <file>';
    const option = commander.createOption(flags, 'specify input file');
    assert.strictEqual(option.flags, flags);
  });

  it('should create an option with the correct description', () => {
    const description = 'specify input file';
    const option = commander.createOption('-f, --file <file>', description);
    assert.strictEqual(option.description, description);
  });

  it('should handle empty description', () => {
    const option = commander.createOption('-f, --file <file>', '');
    assert.strictEqual(option.description, '');
  });

  it('should handle no description parameter', () => {
    const option = commander.createOption('-f, --file <file>');
    assert.strictEqual(option.description, '');
  });
});
