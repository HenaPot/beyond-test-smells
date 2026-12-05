const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.copyInheritedSettings', function() {
  it('should copy all inherited settings from source command', function() {
    // Create source command with specific settings
    const sourceCommand = new commander.Command('source');
    sourceCommand._outputConfiguration = { color: true };
    sourceCommand._helpOption = true;
    sourceCommand._helpCommand = true;
    sourceCommand._helpConfiguration = { sortSubcommands: true };
    sourceCommand._exitCallback = (code) => code;
    sourceCommand._storeOptionsAsProperties = true;
    sourceCommand._combineFlagAndOptionalValue = true;
    sourceCommand._allowExcessArguments = true;
    sourceCommand._enablePositionalOptions = true;
    sourceCommand._showHelpAfterError = true;
    sourceCommand._showSuggestionAfterError = true;

    // Create target command
    const targetCommand = new commander.Command('target');

    // Verify target command has different settings initially
    assert.notStrictEqual(targetCommand._outputConfiguration, sourceCommand._outputConfiguration);
    assert.notStrictEqual(targetCommand._helpOption, sourceCommand._helpOption);
    assert.notStrictEqual(targetCommand._helpCommand, sourceCommand._helpCommand);
    assert.notStrictEqual(targetCommand._helpConfiguration, sourceCommand._helpConfiguration);
    assert.notStrictEqual(targetCommand._exitCallback, sourceCommand._exitCallback);
    assert.notStrictEqual(targetCommand._storeOptionsAsProperties, sourceCommand._storeOptionsAsProperties);
    assert.notStrictEqual(targetCommand._combineFlagAndOptionalValue, sourceCommand._combineFlagAndOptionalValue);
    assert.notStrictEqual(targetCommand._allowExcessArguments, sourceCommand._allowExcessArguments);
    assert.notStrictEqual(targetCommand._enablePositionalOptions, sourceCommand._enablePositionalOptions);
    assert.notStrictEqual(targetCommand._showHelpAfterError, sourceCommand._showHelpAfterError);
    assert.notStrictEqual(targetCommand._showSuggestionAfterError, sourceCommand._showSuggestionAfterError);

    // Copy settings
    const returnedCommand = targetCommand.copyInheritedSettings(sourceCommand);

    // Verify all settings were copied
    assert.strictEqual(targetCommand._outputConfiguration, sourceCommand._outputConfiguration);
    assert.strictEqual(targetCommand._helpOption, sourceCommand._helpOption);
    assert.strictEqual(targetCommand._helpCommand, sourceCommand._helpCommand);
    assert.strictEqual(targetCommand._helpConfiguration, sourceCommand._helpConfiguration);
    assert.strictEqual(targetCommand._exitCallback, sourceCommand._exitCallback);
    assert.strictEqual(targetCommand._storeOptionsAsProperties, sourceCommand._storeOptionsAsProperties);
    assert.strictEqual(targetCommand._combineFlagAndOptionalValue, sourceCommand._combineFlagAndOptionalValue);
    assert.strictEqual(targetCommand._allowExcessArguments, sourceCommand._allowExcessArguments);
    assert.strictEqual(targetCommand._enablePositionalOptions, sourceCommand._enablePositionalOptions);
    assert.strictEqual(targetCommand._showHelpAfterError, sourceCommand._showHelpAfterError);
    assert.strictEqual(targetCommand._showSuggestionAfterError, sourceCommand._showSuggestionAfterError);

    // Verify method returns the command instance for chaining
    assert.strictEqual(returnedCommand, targetCommand);
  });

  it('should handle copying from command with undefined settings', function() {
    const sourceCommand = new commander.Command('source');
    // Leave all settings as undefined
    
    const targetCommand = new commander.Command('target');
    // Set some values to ensure they get cleared
    targetCommand._outputConfiguration = { color: true };
    targetCommand._helpOption = true;
    targetCommand._helpCommand = true;

    targetCommand.copyInheritedSettings(sourceCommand);

    assert.strictEqual(targetCommand._outputConfiguration, undefined);
    assert.strictEqual(targetCommand._helpOption, undefined);
    assert.strictEqual(targetCommand._helpCommand, undefined);
    assert.strictEqual(targetCommand._helpConfiguration, undefined);
    assert.strictEqual(targetCommand._exitCallback, undefined);
    assert.strictEqual(targetCommand._storeOptionsAsProperties, undefined);
    assert.strictEqual(targetCommand._combineFlagAndOptionalValue, undefined);
    assert.strictEqual(targetCommand._allowExcessArguments, undefined);
    assert.strictEqual(targetCommand._enablePositionalOptions, undefined);
    assert.strictEqual(targetCommand._showHelpAfterError, undefined);
    assert.strictEqual(targetCommand._showSuggestionAfterError, undefined);
  });
});
