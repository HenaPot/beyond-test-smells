const assert = require('assert');
const path = require('path');

// Import the module (assuming it's exported as a default function)
const checkLocale = require('/UT/dataset/github-readme-stats/src/translations.js');

// Mock availableLocales for testing
const availableLocales = ['en', 'es', 'fr', 'de', 'zh'];

// Mock the translations file if not defined
// In real testing, use a mock library or manual mock if availableLocales is an external dependency
// For this snippet, assume availableLocales is used directly here

describe('checkLocale', function () {
  before(function () {
    // Mock availableLocales setup, if necessary
    // This assumes function uses some external or global availableLocales, inject if necessary
    global.availableLocales = availableLocales;
  });

  after(function () {
    // Clean up global mocks
    delete global.availableLocales;
  });

  it('should return true for a valid locale', function () {
    assert.strictEqual(checkLocale('en'), true);
    assert.strictEqual(checkLocale('ES'), true);
    assert.strictEqual(checkLocale('Fr'), true);
  });

  it('should return false for an invalid locale', function () {
    assert.strictEqual(checkLocale('jp'), false);
    assert.strictEqual(checkLocale('RU'), false);
    assert.strictEqual(checkLocale(''), false);
  });

  it('should be case-insensitive', function () {
    assert.strictEqual(checkLocale('De'), true);
    assert.strictEqual(checkLocale('zh'), true);
    assert.strictEqual(checkLocale('EN'), true);
  });

  it('should handle null, undefined, and non-string inputs gracefully', function () {
    assert.strictEqual(checkLocale(null), false);
    assert.strictEqual(checkLocale(undefined), false);
    assert.strictEqual(checkLocale(123), false);
    assert.strictEqual(checkLocale({}), false);
    assert.strictEqual(checkLocale([]), false);
  });

  it('should handle edge cases like very large strings or unexpected characters', function () {
    assert.strictEqual(checkLocale('a'.repeat(1000)), false);
    assert.strictEqual(checkLocale('###'), false);
    assert.strictEqual(checkLocale('123EN'), false);
  });

  // Security-focused tests
  it('should prevent injection attacks or unexpected behavior with malicious inputs', function () {
    assert.strictEqual(checkLocale('../../etc/passwd'), false);
    assert.strictEqual(checkLocale('<script>alert(1)</script>'), false);
  });
});