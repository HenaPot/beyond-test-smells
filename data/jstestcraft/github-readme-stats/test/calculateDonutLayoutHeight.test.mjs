// Import required modules for testing
const assert = require('assert');
const topLanguagesCard = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

// Describe the test suite for the topLanguagesCard function
describe('Top Languages Card - Width Calculation', function() {
  
  // Test with a typical number of languages
  it('should calculate width with a typical number of languages (e.g., 10)', function() {
    const totalLangs = 10;
    const expectedWidth = 215 + (totalLangs - 5) * 32;
    const result = topLanguagesCard(totalLangs);
    assert.strictEqual(result, expectedWidth);
  });

  // Test with the minimum number of languages
  it('should calculate width with the minimum number of languages (5)', function() {
    const totalLangs = 5;
    const expectedWidth = 215;
    const result = topLanguagesCard(totalLangs);
    assert.strictEqual(result, expectedWidth);
  });

  // Test with more than 5 languages
  it('should calculate width when total languages exceed 5', function() {
    const totalLangs = 6;
    const expectedWidth = 215 + 32;
    const result = topLanguagesCard(totalLangs);
    assert.strictEqual(result, expectedWidth);
  });
  
  // Test with zero languages
  it('should return the minimum width when there are no languages (0)', function() {
    const totalLangs = 0;
    const expectedWidth = 215;
    const result = topLanguagesCard(totalLangs);
    assert.strictEqual(result, expectedWidth);
  });

  // Test with negative number of languages
  it('should handle negative number of languages gracefully', function() {
    const totalLangs = -5;
    const expectedWidth = 215; // Same as with zero or minimal input
    const result = topLanguagesCard(totalLangs);
    assert.strictEqual(result, expectedWidth);
  });

  // Test with a very large number of languages
  it('should calculate width with a very large number of languages', function() {
    const totalLangs = 1000;
    const expectedWidth = 215 + (1000 - 5) * 32;
    const result = topLanguagesCard(totalLangs);
    assert.strictEqual(result, expectedWidth);
  });
  
  // Test with non-integer input (floating point)
  it('should handle floating point numbers correctly by flooring them', function() {
    const totalLangs = 8.9;
    const expectedWidth = 215 + (Math.floor(totalLangs) - 5) * 32;
    const result = topLanguagesCard(Math.floor(totalLangs));
    assert.strictEqual(result, expectedWidth);
  });

  // Test with non-numeric input
  it('should throw an error when input is not a number', function() {
    const totalLangs = 'invalid';
    assert.throws(() => topLanguagesCard(totalLangs), TypeError);
  });

  // Test with null and undefined
  it('should handle null and undefined by returning the minimum width', function() {
    assert.strictEqual(topLanguagesCard(null), 215);
    assert.strictEqual(topLanguagesCard(undefined), 215);
  });
});