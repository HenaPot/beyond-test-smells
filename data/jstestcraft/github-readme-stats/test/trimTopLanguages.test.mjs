// Import necessary modules from Node.js
const assert = require('assert');

// Example mock implementations of the used functions.
// In real tests, this would be imported from the actual module.
const MAXIMUM_LANGS_COUNT = 10;

function clampValue(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lowercaseTrim(str) {
  return str.toLowerCase().trim();
}

// Placeholder function from the given code snippet
function processLanguages(topLangs, langs_count, hide) {
  let langs = Object.values(topLangs);
  let langsToHide = {};
  let langsCount = clampValue(langs_count, 1, MAXIMUM_LANGS_COUNT);

  // populate langsToHide map for quick lookup while filtering out
  if (hide) {
    hide.forEach((langName) => {
      langsToHide[lowercaseTrim(langName)] = true;
    });
  }

  // filter out languages to be hidden
  langs = langs
    .sort((a, b) => b.size - a.size)
    .filter((lang) => {
      return !langsToHide[lowercaseTrim(lang.name)];
    })
    .slice(0, langsCount);

  const totalLanguageSize = langs.reduce((acc, curr) => acc + curr.size, 0);

  return { langs, totalLanguageSize };
}

describe('processLanguages', function () {

  it('should return empty languages if topLangs is empty', function () {
    const result = processLanguages({}, 5, []);
    assert.deepStrictEqual(result, { langs: [], totalLanguageSize: 0 });
  });

  it('should return langs with sizes sorted descending', function () {
    const topLangs = {
      js: { name: 'JavaScript', size: 50 },
      py: { name: 'Python', size: 100 }
    };
    const result = processLanguages(topLangs, 2, []);
    assert.strictEqual(result.langs.length, 2);
    assert.strictEqual(result.langs[0].name, 'Python');
    assert.strictEqual(result.langs[1].name, 'JavaScript');
  });

  it('should clamp the number of langs according to the max limit', function () {
    const topLangs = {
      js: { name: 'JavaScript', size: 50 },
      py: { name: 'Python', size: 100 }
    };
    const result = processLanguages(topLangs, 1, []);
    assert.strictEqual(result.langs.length, 1);
    assert.strictEqual(result.langs[0].name, 'Python', 'Expect the top language to be Python');
  });

  it('should filter out hidden languages case-insensitively', function () {
    const topLangs = {
      js: { name: 'JavaScript', size: 50 },
      py: { name: 'Python', size: 100 }
    };
    const result = processLanguages(topLangs, 2, [' JavaScript ']);
    assert.strictEqual(result.langs.length, 1);
    assert.strictEqual(result.langs[0].name, 'Python', 'Expect Python not to be hidden');
  });

  it('should handle null or undefined hide input gracefully', function () {
    const topLangs = {
      js: { name: 'JavaScript', size: 50 },
      py: { name: 'Python', size: 100 }
    };
    const result = processLanguages(topLangs, 2, null);
    assert.strictEqual(result.langs.length, 2);

    const result2 = processLanguages(topLangs, 2, undefined);
    assert.strictEqual(result2.langs.length, 2);
  });

  it('should calculate the total language size accurately', function () {
    const topLangs = {
      js: { name: 'JavaScript', size: 50 },
      py: { name: 'Python', size: 100 }
    };
    const result = processLanguages(topLangs, 2, []);
    assert.strictEqual(result.totalLanguageSize, 150);
  });

  it('should work correctly with float sizes and rounding in total size', function () {
    const topLangs = {
      js: { name: 'JavaScript', size: 50.5 },
      py: { name: 'Python', size: 100.2 }
    };
    const result = processLanguages(topLangs, 2, []);
    assert.strictEqual(result.totalLanguageSize, 150.7);
  });

  // Add more tests for potential error scenarios and edge cases if necessary.
});