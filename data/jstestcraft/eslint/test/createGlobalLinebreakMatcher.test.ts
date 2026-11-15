// Importing necessary modules
const assert = require('assert');
const path = require('path');

// Path to the module under test
const modulePath = path.resolve('/UT/dataset/eslint/lib/shared/ast-utils.js');
const { createGlobalLinebreakMatcher } = require(modulePath);

// Mock data for testing
const lineBreakPattern = /\r\n|[\n\r\u2028\u2029]/;

// Mock the RegExp source for testing
global.lineBreakPattern = lineBreakPattern;

// Test suite for createGlobalLinebreakMatcher function
describe('createGlobalLinebreakMatcher', function() {
  it('should return a RegExp object', function() {
    const result = createGlobalLinebreakMatcher();
    assert(result instanceof RegExp, 'Result should be an instance of RegExp');
  });

  it('should have global and unicode flags', function() {
    const result = createGlobalLinebreakMatcher();
    assert.strictEqual(result.flags, 'gu', 'RegExp should have global and unicode flags');
  });

  it('should match linebreaks correctly', function() {
    const matcher = createGlobalLinebreakMatcher();
    const testString = "Line 1\r\nLine 2\nLine 3\rLine 4\u2028Line 5\u2029";
    const matches = testString.match(matcher);

    assert.strictEqual(matches.length, 5, 'Should match all line breaks correctly');
    assert.deepStrictEqual(matches, ['\r\n', '\n', '\r', '\u2028', '\u2029'], 'Matches should include all linebreaks');
  });

  it('should handle empty input string', function() {
    const matcher = createGlobalLinebreakMatcher();
    const testString = "";
    const matches = testString.match(matcher);

    assert.strictEqual(matches, null, 'No matches should be found in an empty string');
  });

  it('should not match strings without linebreaks', function() {
    const matcher = createGlobalLinebreakMatcher();
    const testString = "This is a string without line breaks.";
    const matches = testString.match(matcher);

    assert.strictEqual(matches, null, 'No matches should be found when there are no linebreaks');
  });

  it('should throw an error if lineBreakPattern is not defined', function() {
    delete global.lineBreakPattern; // Temporarily remove the mock

    assert.throws(() => {
      createGlobalLinebreakMatcher();
    }, {
      name: 'ReferenceError',
      message: /lineBreakPattern is not defined/,
    }, 'Should throw ReferenceError when lineBreakPattern is not defined');

    // Restore the mock
    global.lineBreakPattern = lineBreakPattern;
  });
});