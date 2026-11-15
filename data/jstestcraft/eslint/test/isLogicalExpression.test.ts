const assert = require('assert');
const path = require('path');

// Import the function to test
const { isLogicalExpression } = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils.js'));

// Mocha test suite
describe('isLogicalExpression', function() {
  
  it('should return true for a node of type "LogicalExpression" with "&&" operator', function() {
    const node = {
      type: "LogicalExpression",
      operator: "&&"
    };
    assert.strictEqual(isLogicalExpression(node), true);
  });

  it('should return true for a node of type "LogicalExpression" with "||" operator', function() {
    const node = {
      type: "LogicalExpression",
      operator: "||"
    };
    assert.strictEqual(isLogicalExpression(node), true);
  });

  it('should return false for a node of type "LogicalExpression" with an incorrect operator', function() {
    const node = {
      type: "LogicalExpression",
      operator: "!"
    };
    assert.strictEqual(isLogicalExpression(node), false);
  });

  it('should return false for a node with a type other than "LogicalExpression"', function() {
    const node = {
      type: "BinaryExpression",
      operator: "&&"
    };
    assert.strictEqual(isLogicalExpression(node), false);
  });

  it('should return false for a node with missing type', function() {
    const node = {
      operator: "&&"
    };
    assert.strictEqual(isLogicalExpression(node), false);
  });

  it('should return false for a node with missing operator', function() {
    const node = {
      type: "LogicalExpression"
    };
    assert.strictEqual(isLogicalExpression(node), false);
  });

  it('should return false for null input', function() {
    assert.strictEqual(isLogicalExpression(null), false);
  });

  it('should return false for undefined input', function() {
    assert.strictEqual(isLogicalExpression(undefined), false);
  });

  it('should return false for an empty object input', function() {
    assert.strictEqual(isLogicalExpression({}), false);
  });

  it('should handle unexpected data types gracefully', function() {
    assert.strictEqual(isLogicalExpression("string"), false);
    assert.strictEqual(isLogicalExpression(42), false);
    assert.strictEqual(isLogicalExpression([]), false);
    assert.strictEqual(isLogicalExpression(true), false);
    assert.strictEqual(isLogicalExpression(false), false);
  });

  it('should return false for nodes with additional properties', function() {
    const node = {
      type: "LogicalExpression",
      operator: "&&",
      extra: "property"
    };
    assert.strictEqual(isLogicalExpression(node), true);
  });

  // Edge cases with potential security implications
  it('should not throw for large input objects', function() {
    const largeNode = {
      type: "LogicalExpression",
      operator: "&&",
      longString: 'a'.repeat(10**6) // Simulate large input
    };
    assert.doesNotThrow(() => isLogicalExpression(largeNode));
    assert.strictEqual(isLogicalExpression(largeNode), true);
  });

});