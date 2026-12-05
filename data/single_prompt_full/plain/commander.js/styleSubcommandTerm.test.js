const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.styleSubcommandTerm', function() {
  let help;

  beforeEach(function() {
    help = new Help();
    // Mock styling functions to make tests independent of actual styling implementations
    help.styleOptionText = (text) => `OPTION(${text})`;
    help.styleArgumentText = (text) => `ARG(${text})`;
    help.styleSubcommandText = (text) => `SUB(${text})`;
  });

  it('should handle empty string', function() {
    const result = help.styleSubcommandTerm('');
    assert.strictEqual(result, '');
  });

  it('should style [options] as option text', function() {
    const result = help.styleSubcommandTerm('[options]');
    assert.strictEqual(result, 'OPTION([options])');
  });

  it('should style words starting with [ as argument text', function() {
    const result = help.styleSubcommandTerm('[arg]');
    assert.strictEqual(result, 'ARG([arg])');
  });

  it('should style words starting with < as argument text', function() {
    const result = help.styleSubcommandTerm('<arg>');
    assert.strictEqual(result, 'ARG(<arg>)');
  });

  it('should style regular words as subcommand text', function() {
    const result = help.styleSubcommandTerm('subcommand');
    assert.strictEqual(result, 'SUB(subcommand)');
  });

  it('should handle mixed input with all types of terms', function() {
    const result = help.styleSubcommandTerm('subcommand [options] <foo> [bar] extra');
    assert.strictEqual(result, 'SUB(subcommand) OPTION([options]) ARG(<foo>) ARG([bar]) SUB(extra)');
  });

  it('should preserve whitespace between words', function() {
    const result = help.styleSubcommandTerm('  cmd  [opt]  <arg>  ');
    assert.strictEqual(result, '  SUB(cmd)  ARG([opt])  ARG(<arg>)  ');
  });

  it('should handle multiple spaces between words', function() {
    const result = help.styleSubcommandTerm('cmd   [opt]   <arg>');
    assert.strictEqual(result, 'SUB(cmd)   ARG([opt])   ARG(<arg>)');
  });
});
