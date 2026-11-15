// Import the required modules
const assert = require('assert');
const path = require('path');
const { get } = require('lodash');
const { isRoutingModule } = require('/UT/dataset/mindjs/packages/routing/src/utils/index.js');

// Describe the test suite for the isRoutingModule function
describe('isRoutingModule', function() {
  // Test case: Standard case where module name is RoutingModule
  it('should return true for a module with name "RoutingModule"', function() {
    const module = { module: { name: 'RoutingModule' } };
    assert.strictEqual(isRoutingModule(module), true);
  });

  // Test case: Module name is not RoutingModule
  it('should return false for a module with name other than "RoutingModule"', function() {
    const module = { module: { name: 'OtherModule' } };
    assert.strictEqual(isRoutingModule(module), false);
  });

  // Test case: Module object missing the name key
  it('should return false if the module object does not have a name key', function() {
    const module = { module: {} };
    assert.strictEqual(isRoutingModule(module), false);
  });

  // Test case: Module object missing the module key
  it('should return false if the module object does not have a module key', function() {
    const module = {};
    assert.strictEqual(isRoutingModule(module), false);
  });

  // Test case: Null input
  it('should return false if the input is null', function() {
    assert.strictEqual(isRoutingModule(null), false);
  });

  // Test case: Undefined input
  it('should return false if the input is undefined', function() {
    assert.strictEqual(isRoutingModule(undefined), false);
  });

  // Test case: Input is not an object
  it('should return false if the input is not an object (e.g., a string)', function() {
    assert.strictEqual(isRoutingModule('not an object'), false);
  });

  // Test case: Input is an empty object
  it('should return false if the input is an empty object', function() {
    assert.strictEqual(isRoutingModule({}), false);
  });

  // Test case: Module is an array
  it('should return false if the module is an array', function() {
    const module = [{ module: { name: 'RoutingModule' } }];
    assert.strictEqual(isRoutingModule(module), false);
  });

  // Test case: Check for boundary conditions with empty string
  it('should return false if the module name is an empty string', function() {
    const module = { module: { name: '' } };
    assert.strictEqual(isRoutingModule(module), false);
  });

  // Test case: Check for invalid types in name property
  it('should return false if the module name is not a string', function() {
    const module = { module: { name: 12345 } };
    assert.strictEqual(isRoutingModule(module), false);
  });
});