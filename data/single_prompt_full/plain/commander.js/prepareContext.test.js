const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.prepareContext', function() {
  let Help;
  let helpInstance;

  beforeEach(function() {
    // Create a fresh instance of Help for each test
    Help = commander.Help.prototype.constructor;
    helpInstance = new Help();
  });

  it('should set helpWidth to default 80 when no options provided', function() {
    helpInstance.prepareContext({});
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should keep existing helpWidth when already set', function() {
    helpInstance.helpWidth = 120;
    helpInstance.prepareContext({ helpWidth: 90 });
    assert.strictEqual(helpInstance.helpWidth, 120);
  });

  it('should use contextOptions.helpWidth when no helpWidth set', function() {
    helpInstance.prepareContext({ helpWidth: 90 });
    assert.strictEqual(helpInstance.helpWidth, 90);
  });

  it('should handle undefined contextOptions', function() {
    helpInstance.prepareContext(undefined);
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should handle null contextOptions', function() {
    helpInstance.prepareContext(null);
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should ignore contextOptions without helpWidth property', function() {
    helpInstance.prepareContext({ otherOption: 100 });
    assert.strictEqual(helpInstance.helpWidth, 80);
  });
});
