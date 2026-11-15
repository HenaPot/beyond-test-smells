// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { calculateRank } = require('/UT/dataset/github-readme-stats/src/calculateRank');

// Helper functions presumably used in the original code
function exponential_cdf(x) {
  return 1 - Math.exp(-x);
}

function log_normal_cdf(x) {
  return 0.5 + 0.5 * Math.erf(Math.log(x) / Math.SQRT2);
}

// Mock the helper functions to ensure they are covered in the tests
global.exponential_cdf = exponential_cdf;
global.log_normal_cdf = log_normal_cdf;

// Mocha test cases
describe('calculateRank', function () {

  it('should return level "S" for perfect scores', function () {
    const result = calculateRank({
      all_commits: true,
      commits: 10000,
      prs: 500,
      issues: 250,
      reviews: 100,
      repos: 50,
      stars: 500,
      followers: 100
    });
    assert.strictEqual(result.level, "S");
    assert.strictEqual(result.percentile, 100);
  });

  it('should handle zero inputs and return lowest rank', function () {
    const result = calculateRank({
      all_commits: false,
      commits: 0,
      prs: 0,
      issues: 0,
      reviews: 0,
      repos: 0,
      stars: 0,
      followers: 0
    });
    assert.strictEqual(result.level, "C");
    assert.strictEqual(result.percentile, 0);
  });

  it('should handle edge case with NaN inputs', function () {
    const result = calculateRank({
      all_commits: false,
      commits: NaN,
      prs: NaN,
      issues: NaN,
      reviews: NaN,
      repos: NaN,
      stars: NaN,
      followers: NaN
    });
    assert.strictEqual(result.level, "C");
    assert.strictEqual(result.percentile, 0);
  });

  it('should handle null inputs gracefully by treating them as zeros', function () {
    const result = calculateRank({
      all_commits: null,
      commits: null,
      prs: null,
      issues: null,
      reviews: null,
      repos: null,
      stars: null,
      followers: null
    });
    assert.strictEqual(result.level, "C");
    assert.strictEqual(result.percentile, 0);
  });

  it('should return correct level and percentile for mixed values', function () {
    const result = calculateRank({
      all_commits: true,
      commits: 500,
      prs: 25,
      issues: 15,
      reviews: 5,
      repos: 10,
      stars: 200,
      followers: 20
    });
    assert.strictEqual(result.level, "A+");
    assert.ok(result.percentile > 50 && result.percentile < 75);
  });

  it('should correctly handle negative input values', function () {
    const result = calculateRank({
      all_commits: true,
      commits: -100,
      prs: -50,
      issues: -25,
      reviews: -5,
      repos: -10,
      stars: -50,
      followers: -10
    });
    assert.strictEqual(result.level, "C");
    assert.strictEqual(result.percentile, 0);
  });

  it('should correctly handle very large numbers without overflow', function () {
    const result = calculateRank({
      all_commits: true,
      commits: Infinity,
      prs: Infinity,
      issues: Infinity,
      reviews: Infinity,
      repos: Infinity,
      stars: Infinity,
      followers: Infinity
    });
    assert.strictEqual(result.level, "S");
    assert.strictEqual(result.percentile, 100);
  });

  it('should handle cases of undefined inputs', function () {
    const result = calculateRank({
      all_commits: undefined,
      commits: undefined,
      prs: undefined,
      issues: undefined,
      reviews: undefined,
      repos: undefined,
      stars: undefined,
      followers: undefined
    });
    assert.strictEqual(result.level, "C");
    assert.strictEqual(result.percentile, 0);
  });

});