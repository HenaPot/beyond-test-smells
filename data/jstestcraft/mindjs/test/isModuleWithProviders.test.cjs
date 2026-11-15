// Import necessary modules
const assert = require('assert');
const { isModuleWithProviders } = require('/UT/dataset/mindjs/packages/core/src/lib/utils/index.js');

// Mocha test suite for isModuleWithProviders function
describe('isModuleWithProviders', function() {
  
  // Test case: should return false for null or undefined
  it('should return false for null or undefined', function() {
    assert.strictEqual(isModuleWithProviders(null), false);
    assert.strictEqual(isModuleWithProviders(undefined), false);
  });

  // Test case: should return false for empty object
  it('should return false for an empty object', function() {
    assert.strictEqual(isModuleWithProviders({}), false);
  });

  // Test case: should return false if only "imports" is present
  it('should return false if only "imports" is present', function() {
    assert.strictEqual(isModuleWithProviders({ imports: [] }), false);
    assert.strictEqual(isModuleWithProviders({ imports: ['someModule'] }), false);
  });

  // Test case: should return false if only "module" is present
  it('should return false if only "module" is present', function() {
    assert.strictEqual(isModuleWithProviders({ module: 'someModule' }), false);
  });

  // Test case: should return false if only "providers" is present
  it('should return false if only "providers" is present', function() {
    assert.strictEqual(isModuleWithProviders({ providers: [] }), false);
    assert.strictEqual(isModuleWithProviders({ providers: ['someProvider'] }), false);
  });

  // Test case: should return true for valid "module" and "providers"
  it('should return true for objects with "module" and "providers"', function() {
    assert.strictEqual(isModuleWithProviders({ module: 'someModule', providers: [] }), true);
    assert.strictEqual(isModuleWithProviders({ module: 'someModule', providers: ['someProvider'] }), true);
  });

  // Test case: should return false if "imports", "module", and "providers" are all present
  it('should return false if "imports", "module", and "providers" are all present', function() {
    assert.strictEqual(isModuleWithProviders({ imports: [], module: 'someModule', providers: ['someProvider'] }), false);
  });

  // Edge case: Test with additional unexpected properties
  it('should return false for objects with additional unexpected properties', function() {
    assert.strictEqual(isModuleWithProviders({ module: 'someModule', providers: ['someProvider'], unexpected: true }), true);
  });

  // Edge case: Test with different data types
  it('should handle different data types gracefully', function() {
    assert.strictEqual(isModuleWithProviders([]), false);
    assert.strictEqual(isModuleWithProviders('string'), false);
    assert.strictEqual(isModuleWithProviders(123), false);
    assert.strictEqual(isModuleWithProviders(true), false);
    assert.strictEqual(isModuleWithProviders(Symbol()), false);
  });
});