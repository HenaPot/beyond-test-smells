const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.copyInheritedSettings', function() {
  it('should copy all specified settings from source to target', function() {
    // Arrange
    const sourceCommand = new commander.Command('source');
    sourceCommand._outputConfiguration = { color: true };
    sourceCommand._helpOption = true;
    sourceCommand._helpCommand = true;
    sourceCommand._helpConfiguration = { sortSubcommands: true };
    sourceCommand._exitCallback = () => {};
    sourceCommand._storeOptionsAsProperties = true;
    sourceCommand._combineFlagAndOptionalValue = true;
    sourceCommand._allowExcessArguments = true;
    sourceCommand._enablePositionalOptions = true;
    sourceCommand._showHelpAfterError = true;
    sourceCommand._showSuggestionAfterError = true;
    sourceCommand._extraProperty = 'should not be copied'; // Extra property to verify

    const targetCommand = new commander.Command('target');
    
    // Act
    const result = targetCommand.copyInheritedSettings(sourceCommand);

    // Assert
    assert.strictEqual(result, targetCommand, 'should return target command');
    assert.deepStrictEqual(targetCommand._outputConfiguration, sourceCommand._outputConfiguration);
    assert.strictEqual(targetCommand._helpOption, sourceCommand._helpOption);
    assert.strictEqual(targetCommand._helpCommand, sourceCommand._helpCommand);
    assert.deepStrictEqual(targetCommand._helpConfiguration, sourceCommand._helpConfiguration);
    assert.strictEqual(targetCommand._exitCallback, sourceCommand._exitCallback);
    assert.strictEqual(targetCommand._storeOptionsAsProperties, sourceCommand._storeOptionsAsProperties);
    assert.strictEqual(targetCommand._combineFlagAndOptionalValue, sourceCommand._combineFlagAndOptionalValue);
    assert.strictEqual(targetCommand._allowExcessArguments, sourceCommand._allowExcessArguments);
    assert.strictEqual(targetCommand._enablePositionalOptions, sourceCommand._enablePositionalOptions);
    assert.strictEqual(targetCommand._showHelpAfterError, sourceCommand._showHelpAfterError);
    assert.strictEqual(targetCommand._showSuggestionAfterError, sourceCommand._showSuggestionAfterError);
    assert.strictEqual(targetCommand._extraProperty, undefined, 'should not copy extra properties');
  });

  it('should handle null/undefined source properties', function() {
    // Arrange
    const sourceCommand = new commander.Command('source');
    // Leave all properties undefined

    const targetCommand = new commander.Command('target');
    // Set some initial values
    targetCommand._helpOption = true;
    targetCommand._showHelpAfterError = true;

    // Act
    targetCommand.copyInheritedSettings(sourceCommand);

    // Assert
    assert.strictEqual(targetCommand._helpOption, undefined);
    assert.strictEqual(targetCommand._showHelpAfterError, undefined);
    // Verify a sampling of other properties
    assert.strictEqual(targetCommand._outputConfiguration, undefined);
    assert.strictEqual(targetCommand._exitCallback, undefined);
  });

  it('should throw when source command is null or undefined', function() {
    // Arrange
    const targetCommand = new commander.Command('target');

    // Act & Assert
    assert.throws(() => targetCommand.copyInheritedSettings(null), TypeError);
    assert.throws(() => targetCommand.copyInheritedSettings(undefined), TypeError);
  });

  it('should not modify target properties not specified in source', function() {
    // Arrange
    const sourceCommand = new commander.Command('source');
    sourceCommand._helpOption = true;
    // Only set one property

    const targetCommand = new commander.Command('target');
    targetCommand._outputConfiguration = { color: false };
    const originalOutputConfig = targetCommand._outputConfiguration;
    targetCommand._extraProperty = 'should remain';

    // Act
    targetCommand.copyInheritedSettings(sourceCommand);

    // Assert
    assert.strictEqual(targetCommand._helpOption, true);
    assert.strictEqual(targetCommand._outputConfiguration, originalOutputConfig);
    assert.strictEqual(targetCommand._extraProperty, 'should remain');
  });
});
