// File: /UT/dataset/github-readme-stats/test/createProgressNode.test.js

const assert = require('assert');
const path = require('path');
const createProgressNode = require('/UT/dataset/github-readme-stats/src/common/createProgressNode.js');
const clampValue = require('/UT/dataset/github-readme-stats/src/common/clampValue.js'); // Assuming clampValue is defined

describe('createProgressNode', function() {
  it('should return SVG string with valid parameters', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 50,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg width="100" x="10" y="20">'));
    assert.ok(result.includes('<rect rx="5" ry="5" x="0" y="0" width="100" height="8" fill="gray"></rect>'));
    assert.ok(result.includes('<svg data-testid="lang-progress" width="50%">'));
    assert.ok(result.includes('fill="red"'));
    assert.ok(result.includes('style="animation-delay: 0ms;"'));
  });

  it('should clamp progress value to a minimum of 2%', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 1,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg data-testid="lang-progress" width="2%">'));
  });

  it('should clamp progress value to a maximum of 100%', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 110,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg data-testid="lang-progress" width="100%">'));
  });

  it('should handle zero progress', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 0,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg data-testid="lang-progress" width="2%">')); // Clamped to 2%
  });

  it('should handle NaN progress', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: NaN,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg data-testid="lang-progress" width="2%">')); // Treated as less than minimum
  });

  it('should handle undefined progress', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: undefined,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg data-testid="lang-progress" width="2%">')); // Treated as less than minimum
  });

  it('should handle null progress', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: null,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg data-testid="lang-progress" width="2%">')); // Treated as less than minimum
  });

  it('should handle large width value', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 1e6,
      color: 'red',
      progress: 50,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg width="1000000" x="10" y="20">'));
  });

  it('should handle negative width value', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: -100,
      color: 'red',
      progress: 50,
      progressBarBackgroundColor: 'gray',
      delay: 0,
    });

    assert.ok(result.includes('<svg width="-100" x="10" y="20">'));
  });

  it('should handle invalid color inputs', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: '',
      progress: 50,
      progressBarBackgroundColor: '',
      delay: 0,
    });
    
    assert.ok(result.includes('fill=""')); // No color filled
  });

  it('should handle empty progressBarBackgroundColor', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 50,
      progressBarBackgroundColor: '',
      delay: 0,
    });

    assert.ok(result.includes('<rect rx="5" ry="5" x="0" y="0" width="100" height="8" fill=""></rect>'));
  });

  it('should handle negative delay value', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 50,
      progressBarBackgroundColor: 'gray',
      delay: -100,
    });

    assert.ok(result.includes('style="animation-delay: -100ms;"'));
  });

  it('should handle large delay value', function() {
    const result = createProgressNode({
      x: 10,
      y: 20,
      width: 100,
      color: 'red',
      progress: 50,
      progressBarBackgroundColor: 'gray',
      delay: 1e6,
    });

    assert.ok(result.includes('style="animation-delay: 1000000ms;"'));
  });
});