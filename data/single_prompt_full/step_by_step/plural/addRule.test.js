const assert = require('assert');
const plural = require('plural');

describe('plural.addRule', function() {
  // Store original rules to restore after each test
  let originalRules;

  beforeEach(function() {
    // Make a copy of the original rules
    originalRules = plural.rules.slice();
  });

  afterEach(function() {
    // Restore original rules
    plural.rules = originalRules.slice();
  });

  it('should add a new rule to the beginning of rules array', function() {
    const initialLength = plural.rules.length;
    const match = /test$/;
    const result = 'tests';

    plural.addRule(match, result);

    assert.strictEqual(plural.rules.length, initialLength + 1);
    assert.deepStrictEqual(plural.rules[0], [match, result]);
  });

  it('should return the plural object for chaining', function() {
    const returnValue = plural.addRule('mouse', 'mice');
    assert.strictEqual(returnValue, plural);
  });

  it('should handle string match patterns', function() {
    plural.addRule('ox', 'oxen');
    assert.strictEqual(typeof plural.rules[0][0], 'string');
    assert.strictEqual(plural.rules[0][0], 'ox');
  });

  it('should handle regex match patterns', function() {
    const regex = /person$/i;
    plural.addRule(regex, 'people');
    assert(regex.test(plural.rules[0][0].toString()));
  });

  it('should handle empty string match', function() {
    plural.addRule('', 'empty');
    assert.strictEqual(plural.rules[0][0], '');
    assert.strictEqual(plural.rules[0][1], 'empty');
  });

  it('should handle non-string results', function() {
    plural.addRule('datum', 123);
    assert.strictEqual(plural.rules[0][1], 123);
  });

  it('should maintain existing rules after new one', function() {
    const originalFirstRule = plural.rules[0];
    plural.addRule('new', 'rule');
    assert.notDeepStrictEqual(plural.rules[0], originalFirstRule);
    assert.deepStrictEqual(plural.rules[1], originalFirstRule);
  });

  it('should handle undefined/null inputs without throwing', function() {
    assert.doesNotThrow(() => {
      plural.addRule(undefined, null);
    });
    assert.strictEqual(plural.rules[0][0], undefined);
    assert.strictEqual(plural.rules[0][1], null);
  });
});
