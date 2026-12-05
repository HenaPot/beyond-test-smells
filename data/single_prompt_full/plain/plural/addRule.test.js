const assert = require('assert');
const plural = require('plural');

describe('plural.addRule', function() {
  beforeEach(function() {
    // Reset rules to default before each test
    plural.reset();
  });

  it('should add a new rule to the beginning of the rules array', function() {
    const initialLength = plural.rules.length;
    const newRule = [/test$/i, 'tests'];

    plural.addRule(newRule[0], newRule[1]);

    assert.strictEqual(plural.rules.length, initialLength + 1);
    assert.deepStrictEqual(plural.rules[0], newRule);
  });

  it('should make the new rule take precedence over existing rules', function() {
    // Add a custom rule that should take precedence
    plural.addRule(/apple$/i, 'apples');

    const result = plural('apple');
    assert.strictEqual(result, 'apples');
  });

  it('should return the plural object for chaining', function() {
    const returnValue = plural.addRule(/test$/i, 'tests');
    assert.strictEqual(returnValue, plural);
  });

  it('should handle string patterns as well as regex', function() {
    const stringPattern = 'test';
    plural.addRule(stringPattern, 'tests');

    const firstRule = plural.rules[0];
    assert.ok(firstRule[0] instanceof RegExp);
    assert.strictEqual(firstRule[0].toString(), '/test/i');
    assert.strictEqual(firstRule[1], 'tests');
  });

  it('should maintain the existing rules after adding new ones', function() {
    const originalRules = [...plural.rules];
    plural.addRule(/test$/i, 'tests');

    // Check that all original rules are still present (just shifted down)
    for (let i = 0; i < originalRules.length; i++) {
      assert.deepStrictEqual(plural.rules[i + 1], originalRules[i]);
    }
  });
});
