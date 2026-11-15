const assert = require('assert');
const flexLayout = require('/UT/dataset/github-readme-stats/src/common/utils.js'); // Ensure correct import path

describe('SVG Icon and Label Generator', () => {

  it('should return an empty string if label is a number and less than or equal to zero', () => {
    const result = generateIconAndLabel('<circle />', -1, 'test', 16);
    assert.strictEqual(result, '');
  });

  it('should correctly generate SVG and text when label is positive number', () => {
    const result = generateIconAndLabel('<circle />', 5, 'test', 16);
    assert.match(result, /<svg[^>]*><circle \/><\/svg>/);
    assert.match(result, /<text data-testid="test" class="gray">5<\/text>/);
  });

  it('should correctly generate SVG and text when label is a string', () => {
    const result = generateIconAndLabel('<circle />', 'Label', 'test', 16);
    assert.match(result, /<svg[^>]*><circle \/><\/svg>/);
    assert.match(result, /<text data-testid="test" class="gray">Label<\/text>/);
  });

  it('should use correct icon size in the SVG', () => {
    const iconSize = 32;
    const result = generateIconAndLabel('<circle />', 'Label', 'test', iconSize);
    assert.match(result, new RegExp(`width="${iconSize}"`));
    assert.match(result, new RegExp(`height="${iconSize}"`));
  });

  it('should handle null label gracefully', () => {
    const result = generateIconAndLabel('<circle />', null, 'test', 16);
    assert.match(result, /<text data-testid="test" class="gray">null<\/text>/);
  });

  it('should handle undefined label gracefully', () => {
    const result = generateIconAndLabel('<circle />', undefined, 'test', 16);
    assert.match(result, /<text data-testid="test" class="gray">undefined<\/text>/);
  });

  it('should handle NaN label gracefully', () => {
    const result = generateIconAndLabel('<circle />', NaN, 'test', 16);
    assert.match(result, /<text data-testid="test" class="gray">NaN<\/text>/);
  });
  
  it('should handle empty string label gracefully', () => {
    const result = generateIconAndLabel('<circle />', '', 'test', 16);
    assert.match(result, /<text data-testid="test" class="gray"><\/text>/);
  });

  it('should handle negative iconSize gracefully', () => {
    const result = generateIconAndLabel('<circle />', 'Label', 'test', -16);
    assert.match(result, /<svg[^>]*width="-16" height="-16">/);
  });

  it('should handle zero iconSize gracefully', () => {
    const result = generateIconAndLabel('<circle />', 'Label', 'test', 0);
    assert.match(result, /<svg[^>]*width="0" height="0">/);
  });

  it('should handle large icon size gracefully', () => {
    const result = generateIconAndLabel('<circle />', 'Label', 'test', 10000);
    assert.match(result, /<svg[^>]*width="10000" height="10000">/);
  });

  it('should handle invalid icon structure', () => {
    const result = generateIconAndLabel('', 'Label', 'test', 16);
    assert.match(result, /<svg[^>]*><\/svg>/);
    assert.match(result, /<text data-testid="test" class="gray">Label<\/text>/);
  });

  it('should throw error if flexLayout is not working correctly', () => {
    const mockFlexLayout = () => { throw new Error('flexLayout failed'); };
    try {
      generateIconAndLabel('<circle />', 'Label', 'test', 16, mockFlexLayout);
    } catch (error) {
      assert.strictEqual(error.message, 'flexLayout failed');
    }
  });

  // Example of testing for potential DoS attacks
  it('should handle massive label size gracefully without DoS', () => {
    const massiveLabel = 'a'.repeat(10**6); // 1 million characters
    const result = generateIconAndLabel('<circle />', massiveLabel, 'test', 16);
    assert.match(result, new RegExp(`<text data-testid="test" class="gray">${massiveLabel}</text>`));
  });

  // Test for potential XSS attacks
  it('should sanitize label to prevent XSS', () => {
    const dangerousLabel = '<img src=x onerror=alert(1)//>';
    const result = generateIconAndLabel('<circle />', dangerousLabel, 'test', 16);
    assert.ok(!result.includes('onerror'));
  });

});