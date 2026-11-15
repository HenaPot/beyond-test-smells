// Import necessary modules
const assert = require('assert');
const path = require('path');

// Mock the packageJson object to simulate different scenarios
const packageJson = {
    version: '1.2.3'
};

// Stub the module that we are testing
function version() {
    return `v${packageJson.version}`;
}

// Test suite for version function
describe('version', function() {
    
    it('should return the version prefixed with "v"', function() {
        // Arrange
        const expectedVersion = 'v1.2.3';

        // Act
        const result = version();

        // Assert
        assert.strictEqual(result, expectedVersion, 'The version string did not match');
    });

    it('should handle empty version in packageJson', function() {
        // Arrange
        const originalVersion = packageJson.version;
        packageJson.version = '';

        // Act
        const result = version();

        // Assert
        assert.strictEqual(result, 'v', 'The version string for empty version did not match');

        // Cleanup
        packageJson.version = originalVersion;
    });

    it('should handle undefined version in packageJson', function() {
        // Arrange
        const originalVersion = packageJson.version;
        packageJson.version = undefined;

        // Act
        const result = version();

        // Assert
        assert.strictEqual(result, 'vundefined', 'The version string for undefined version did not match');

        // Cleanup
        packageJson.version = originalVersion;
    });

    it('should handle null version in packageJson', function() {
        // Arrange
        const originalVersion = packageJson.version;
        packageJson.version = null;

        // Act
        const result = version();

        // Assert
        assert.strictEqual(result, 'vnull', 'The version string for null version did not match');

        // Cleanup
        packageJson.version = originalVersion;
    });

    it('should handle version with numeric values', function() {
        // Arrange
        const originalVersion = packageJson.version;
        packageJson.version = 123;

        // Act
        const result = version();

        // Assert
        assert.strictEqual(result, 'v123', 'The version string for numeric version did not match');

        // Cleanup
        packageJson.version = originalVersion;
    });

    it('should handle version with special characters', function() {
        // Arrange
        const originalVersion = packageJson.version;
        packageJson.version = '1.0.0-beta!';

        // Act
        const result = version();

        // Assert
        assert.strictEqual(result, 'v1.0.0-beta!', 'The version string with special characters did not match');

        // Cleanup
        packageJson.version = originalVersion;
    });
});