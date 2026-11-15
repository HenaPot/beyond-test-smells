// Import the necessary modules
const assert = require('assert');
const rankIconGenerator = require('/UT/dataset/github-readme-stats/src/common/icons.js');

describe('rankIconGenerator', function() {
  
  it('should return the GitHub icon SVG when rankIcon is "github"', function() {
    const result = rankIconGenerator("github", null, null);
    assert.ok(result.includes('<svg'));
    assert.ok(result.includes('data-testid="github-rank-icon"'));
  });

  it('should return the percentiles as text when rankIcon is "percentile"', function() {
    const percentile = 99.9;
    const result = rankIconGenerator("percentile", null, percentile);
    assert.ok(result.includes('data-testid="percentile-top-header"'));
    assert.ok(result.includes('data-testid="percentile-rank-value"'));
    assert.ok(result.includes('99.9%'));
  });

  it('should return the rank level text when rankIcon is "default"', function() {
    const rankLevel = "A+";
    const result = rankIconGenerator("default", rankLevel, null);
    assert.ok(result.includes('data-testid="level-rank-icon"'));
    assert.ok(result.includes(rankLevel));
  });

  it('should return the rank level text when rankIcon is undefined', function() {
    const rankLevel = "A";
    const result = rankIconGenerator(undefined, rankLevel, null);
    assert.ok(result.includes('data-testid="level-rank-icon"'));
    assert.ok(result.includes(rankLevel));
  });

  describe('Edge cases and error scenarios', function() {
    it('should handle non-numeric percentile gracefully', function() {
      const result = rankIconGenerator("percentile", null, "not a number");
      // NaN.toFixed() would throw, so we check if it doesn't result in an invalid SVG
      assert.ok(result.includes('data-testid="percentile-rank-value"'));
    });

    it('should handle negative percentile', function() {
      const result = rankIconGenerator("percentile", null, -1);
      assert.ok(result.includes('-1.0%'));
    });

    it('should handle infinity percentile', function() {
      const result = rankIconGenerator("percentile", null, Infinity);
      assert.ok(result.includes('Infinity%'));
    });

    it('should default to level rank for "unknown" rankIcon value', function() {
      const rankLevel = "C";
      const result = rankIconGenerator("unknown", rankLevel, null);
      assert.ok(result.includes('data-testid="level-rank-icon"'));
      assert.ok(result.includes(rankLevel));
    });
  });

  describe('Security and DoS scenarios', function() {
    it('should not fail with large string inputs', function() {
      const longString = 'A'.repeat(10**6);
      const result = rankIconGenerator(longString, longString, longString);
      assert.ok(result); // Test should complete without crashing
    });

    it('should not fail with boundary number inputs', function() {
      const largeNumber = Number.MAX_SAFE_INTEGER;
      const result = rankIconGenerator("percentile", null, largeNumber);
      assert.ok(result.includes(`${largeNumber}.0%`));
    });

    it('should not hang with undefined inputs', function() {
      assert.doesNotThrow(() => {
        rankIconGenerator(undefined, undefined, undefined);
      });
    });
  });

});