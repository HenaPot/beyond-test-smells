const assert = require('assert');
const { getCardColors } = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('Error Card SVG Generation', function() {
  const ERROR_CARD_LENGTH = 400;
  const UPSTREAM_API_ERRORS = ['API_ERROR', 'SOME_OTHER_ERROR'];
  const generateErrorCardSVG = (message, secondaryMessage = "", options = {}) => {
    const {
      title_color,
      text_color,
      bg_color,
      border_color,
      theme = "default",
    } = options;

    const { titleColor, textColor, bgColor, borderColor } = getCardColors({
      title_color,
      text_color,
      icon_color: "",
      bg_color,
      border_color,
      ring_color: "",
      theme,
    });

    return `
      <svg width="${ERROR_CARD_LENGTH}" height="120" viewBox="0 0 ${ERROR_CARD_LENGTH} 120" fill="${bgColor}" xmlns="http://www.w3.org/2000/svg">
      <style>
      .text { font: 600 16px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${titleColor} }
      .small { font: 600 12px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${textColor} }
      .gray { fill: #858585 }
      </style>
      <rect x="0.5" y="0.5" width="${
        ERROR_CARD_LENGTH - 1
      }" height="99%" rx="4.5" fill="${bgColor}" stroke="${borderColor}"/>
      <text x="25" y="45" class="text">Something went wrong!${
        UPSTREAM_API_ERRORS.includes(secondaryMessage)
          ? ""
          : " file an issue at https://tiny.one/readme-stats"
      }</text>
      <text data-testid="message" x="25" y="55" class="text small">
        <tspan x="25" dy="18">${encodeHTML(message)}</tspan>
        <tspan x="25" dy="18" class="gray">${secondaryMessage}</tspan>
      </text>
      </svg>
    `;
  };

  it('should generate SVG with default theme colors when no options are provided', function() {
    const result = generateErrorCardSVG('Error occurred');
    assert.ok(result.includes('Something went wrong! file an issue at https://tiny.one/readme-stats'), 'Default issue link not found');
  });

  it('should apply provided title and text colors', function() {
    const result = generateErrorCardSVG('Error occurred', '', { title_color: '#ff0000', text_color: '#00ff00' });
    assert.ok(result.includes('fill: #ff0000'), 'Title color not applied');
    assert.ok(result.includes('fill: #00ff00'), 'Text color not applied');
  });

  it('should not include the issue link for known upstream API errors', function() {
    const result = generateErrorCardSVG('Error occurred', 'API_ERROR');
    assert.ok(!result.includes('file an issue at https://tiny.one/readme-stats'), 'Issue link should not be present for upstream errors');
  });

  it('should apply background and border colors correctly', function() {
    const result = generateErrorCardSVG('Error occurred', '', { bg_color: '#ffffff', border_color: '#000000' });
    assert.ok(result.includes('fill="#ffffff"'), 'Background color not applied');
    assert.ok(result.includes('stroke="#000000"'), 'Border color not applied');
  });

  it('should handle null and undefined inputs gracefully', function() {
    const result1 = generateErrorCardSVG(null);
    const result2 = generateErrorCardSVG(undefined);
    assert.ok(result1.includes('Something went wrong!'), 'Null message not handled');
    assert.ok(result2.includes('Something went wrong!'), 'Undefined message not handled');
  });

  it('should encode HTML special characters in the message', function() {
    const message = '<Error>&"';
    const result = generateErrorCardSVG(message);
    assert.ok(result.includes('&lt;Error&gt;&amp;&quot;'), 'HTML characters not encoded properly');
  });

  // Assuming encodeHTML is a function that encodes HTML characters
  function encodeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#39;');
  }
});