// test/utils.test.js

const assert = require('assert');
const generateLangSVG = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('generateLangSVG', function() {
    it('should generate correct SVG with valid language name and color', function() {
        const langName = 'JavaScript';
        const langColor = '#f1e05a';
        const expectedOutput = `
    <g data-testid="primary-lang">
      <circle data-testid="lang-color" cx="0" cy="-5" r="6" fill="#f1e05a" />
      <text data-testid="lang-name" class="gray" x="15">JavaScript</text>
    </g>
    `;
        const result = generateLangSVG(langName, langColor);
        assert.strictEqual(result.trim(), expectedOutput.trim());
    });

    it('should handle null language name', function() {
        const langName = null;
        const langColor = '#f1e05a';
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<text data-testid="lang-name" class="gray" x="15">null</text>'));
    });

    it('should handle undefined language name', function() {
        const langName = undefined;
        const langColor = '#f1e05a';
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<text data-testid="lang-name" class="gray" x="15">undefined</text>'));
    });

    it('should handle empty language name', function() {
        const langName = '';
        const langColor = '#f1e05a';
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<text data-testid="lang-name" class="gray" x="15"></text>'));
    });

    it('should handle null language color', function() {
        const langName = 'JavaScript';
        const langColor = null;
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<circle data-testid="lang-color" cx="0" cy="-5" r="6" fill="null" />'));
    });

    it('should handle undefined language color', function() {
        const langName = 'JavaScript';
        const langColor = undefined;
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<circle data-testid="lang-color" cx="0" cy="-5" r="6" fill="undefined" />'));
    });

    it('should handle empty language color', function() {
        const langName = 'JavaScript';
        const langColor = '';
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<circle data-testid="lang-color" cx="0" cy="-5" r="6" fill="" />'));
    });

    it('should handle numeric language color', function() {
        const langName = 'JavaScript';
        const langColor = 12345;
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<circle data-testid="lang-color" cx="0" cy="-5" r="6" fill="12345" />'));
    });

    it('should handle large input strings without crashing', function() {
        const langName = 'A'.repeat(10000);
        const langColor = '#f1e05a';
        assert.doesNotThrow(() => {
            generateLangSVG(langName, langColor);
        });
    });

    it('should handle non-string data types for language name', function() {
        const langName = 12345;
        const langColor = '#f1e05a';
        const result = generateLangSVG(langName, langColor);
        assert.ok(result.includes('<text data-testid="lang-name" class="gray" x="15">12345</text>'));
    });

});