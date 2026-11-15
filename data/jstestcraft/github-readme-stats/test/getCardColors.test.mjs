// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { yourFunction } = require('/UT/dataset/github-readme-stats/src/common/utils');

// Mock themes object to simulate theme behavior
const themes = {
  default: {
    title_color: '000000',
    text_color: '111111',
    icon_color: '222222',
    bg_color: 'FFFFFF',
    border_color: '333333',
    ring_color: '444444',
  },
  dark: {
    title_color: 'FFFFFF',
    text_color: 'EEEEEE',
    icon_color: 'DDDDDD',
    bg_color: '000000',
    border_color: 'CCCCCC',
    ring_color: 'BBBBBB',
  },
};

// Mock fallbackColor function
const fallbackColor = (desiredColor, fallbackColor) => {
  // Simulate color validation
  if (typeof desiredColor !== 'string' || !/^#[0-9A-F]{6}$/i.test(desiredColor)) {
    return fallbackColor;
  }
  return desiredColor;
};

describe('Your Function Tests', function () {
  it('should return default theme colors when no arguments are provided', function () {
    const result = yourFunction({});
    assert.strictEqual(result.titleColor, '#000000');
    assert.strictEqual(result.textColor, '#111111');
    assert.strictEqual(result.iconColor, '#222222');
    assert.strictEqual(result.bgColor, '#FFFFFF');
    assert.strictEqual(result.borderColor, '#333333');
    assert.strictEqual(result.ringColor, '#444444');
  });

  it('should fallback to default theme colors for invalid inputs', function () {
    const result = yourFunction({
      title_color: 'invalid',
      text_color: 'invalid',
      icon_color: 'invalid',
      bg_color: 'invalid',
      border_color: 'invalid',
      ring_color: 'invalid',
    });
    assert.strictEqual(result.titleColor, '#000000');
    assert.strictEqual(result.textColor, '#111111');
    assert.strictEqual(result.iconColor, '#222222');
    assert.strictEqual(result.bgColor, '#FFFFFF');
    assert.strictEqual(result.borderColor, '#333333');
    assert.strictEqual(result.ringColor, '#444444');
  });

  it('should choose user-defined colors over theme colors', function () {
    const result = yourFunction({
      title_color: '#123456',
      text_color: '#654321',
      icon_color: '#abcdef',
      bg_color: '#fedcba',
      border_color: '#112233',
      ring_color: '#334455',
    });
    assert.strictEqual(result.titleColor, '#123456');
    assert.strictEqual(result.textColor, '#654321');
    assert.strictEqual(result.iconColor, '#abcdef');
    assert.strictEqual(result.bgColor, '#fedcba');
    assert.strictEqual(result.borderColor, '#112233');
    assert.strictEqual(result.ringColor, '#334455');
  });

  it('should throw an error when non-string colors are provided', function () {
    assert.throws(() => {
      yourFunction({
        title_color: 123,
        text_color: null,
        icon_color: {},
        bg_color: [],
        border_color: undefined,
        ring_color: NaN,
      });
    }, /Unexpected behavior, all colors except background should be string./);
  });

  it('should correctly apply theme colors when only theme is provided', function () {
    const result = yourFunction({
      theme: 'dark',
    });
    assert.strictEqual(result.titleColor, '#FFFFFF');
    assert.strictEqual(result.textColor, '#EEEEEE');
    assert.strictEqual(result.iconColor, '#DDDDDD');
    assert.strictEqual(result.bgColor, '#000000');
    assert.strictEqual(result.borderColor, '#CCCCCC');
    assert.strictEqual(result.ringColor, '#BBBBBB');
  });

  it('should handle null and undefined gracefully by using default theme', function () {
    const result = yourFunction({
      title_color: null,
      text_color: undefined,
      theme: 'nonexistent',
    });
    assert.strictEqual(result.titleColor, '#000000');
    assert.strictEqual(result.textColor, '#111111');
    assert.strictEqual(result.iconColor, '#222222');
    assert.strictEqual(result.bgColor, '#FFFFFF');
    assert.strictEqual(result.borderColor, '#333333');
    assert.strictEqual(result.ringColor, '#444444');
  });

  it('should fallback to titleColor for ringColor if both user and theme colors are invalid', function () {
    const result = yourFunction({
      ring_color: 'invalid',
      theme: 'dark',
    });
    assert.strictEqual(result.ringColor, '#FFFFFF'); // Fallback to titleColor
  });
});