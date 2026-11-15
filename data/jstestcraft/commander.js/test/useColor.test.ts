const assert = require('assert');
const path = require('path');

// Absolute path import for module under test
const { useColor } = require('/UT/dataset/commander.js/lib/command.js');

describe('useColor', function () {
  
  afterEach(function () {
    // Clean up environment variables to avoid side effects
    delete process.env.NO_COLOR;
    delete process.env.FORCE_COLOR;
    delete process.env.CLICOLOR_FORCE;
  });

  it('should return false if NO_COLOR is set', function () {
    process.env.NO_COLOR = 'true';
    assert.strictEqual(useColor(), false);
  });

  it('should return false if FORCE_COLOR is "0"', function () {
    process.env.FORCE_COLOR = '0';
    assert.strictEqual(useColor(), false);
  });

  it('should return false if FORCE_COLOR is "false"', function () {
    process.env.FORCE_COLOR = 'false';
    assert.strictEqual(useColor(), false);
  });

  it('should return true if FORCE_COLOR is set to "1"', function () {
    process.env.FORCE_COLOR = '1';
    assert.strictEqual(useColor(), true);
  });

  it('should return true if FORCE_COLOR is set to any truthy value', function () {
    process.env.FORCE_COLOR = 'true';
    assert.strictEqual(useColor(), true);
  });

  it('should return true if CLICOLOR_FORCE is set', function () {
    process.env.CLICOLOR_FORCE = '1';
    assert.strictEqual(useColor(), true);
  });

  it('should return undefined if no relevant environment variables are set', function () {
    assert.strictEqual(useColor(), undefined);
  });

  it('should handle invalid data types for environment variables', function () {
    process.env.FORCE_COLOR = {};
    assert.strictEqual(useColor(), undefined);

    process.env.FORCE_COLOR = null;
    assert.strictEqual(useColor(), undefined);

    process.env.CLICOLOR_FORCE = [];
    assert.strictEqual(useColor(), undefined);
  });

  it('should handle boundary conditions with edge case values', function () {
    process.env.FORCE_COLOR = '0.5';
    assert.strictEqual(useColor(), true);

    process.env.FORCE_COLOR = '-1';
    assert.strictEqual(useColor(), true);

    process.env.CLICOLOR_FORCE = '';
    assert.strictEqual(useColor(), true);
  });

  it('should handle concurrent environment variable changes', function () {
    process.env.NO_COLOR = 'true';
    process.env.FORCE_COLOR = '1';
    assert.strictEqual(useColor(), false);

    delete process.env.NO_COLOR;
    process.env.CLICOLOR_FORCE = '1';
    assert.strictEqual(useColor(), true);
  });
});