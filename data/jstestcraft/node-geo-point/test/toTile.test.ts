// Import necessary modules for testing
const assert = require('assert');
const GeoPoint = require('/UT/dataset/node-geo-point/src/geo-point');

// Define the test suite
describe('GeoPoint.toTile', function() {
    // Test with valid coordinates and zoom level
    it('should correctly convert coordinates to tile index at zoom level 1', function() {
        const coordinate = { latitude: 0, longitude: 0 };
        const zoom = 1;
        const expectedTile = { x: 1, y: 1 };

        const result = GeoPoint.toTile(coordinate, zoom);
        assert.deepStrictEqual(result, expectedTile);
    });

    // Test with maximum zoom level
    it('should correctly convert coordinates to tile index at maximum zoom level', function() {
        const coordinate = { latitude: 45, longitude: 45 };
        const zoom = 21; // Maximum zoom level
        const expectedTile = { x: 1113195, y: 1113195 };

        const result = GeoPoint.toTile(coordinate, zoom);
        assert.deepStrictEqual(result, expectedTile);
    });

    // Test with edge case: coordinates at the extremes
    it('should correctly convert coordinates at the poles', function() {
        const coordinate = { latitude: 90, longitude: 180 };
        const zoom = 1;
        const expectedTile = { x: 2, y: 0 };

        const result = GeoPoint.toTile(coordinate, zoom);
        assert.deepStrictEqual(result, expectedTile);
    });

    // Test with negative coordinates
    it('should handle negative coordinates correctly', function() {
        const coordinate = { latitude: -45, longitude: -45 };
        const zoom = 2;
        const expectedTile = { x: 1, y: 2 };

        const result = GeoPoint.toTile(coordinate, zoom);
        assert.deepStrictEqual(result, expectedTile);
    });

    // Test with invalid zoom level
    it('should handle invalid zoom levels gracefully', function() {
        const coordinate = { latitude: 0, longitude: 0 };
        const zoom = -1; // Invalid zoom level, edge case
        assert.throws(() => {
            GeoPoint.toTile(coordinate, zoom);
        }, RangeError);
    });

    // Test with invalid coordinate types
    it('should throw an error for invalid coordinate types', function() {
        const coordinate = { latitude: 'not a number', longitude: 'not a number' };
        const zoom = 1;
        assert.throws(() => {
            GeoPoint.toTile(coordinate, zoom);
        }, TypeError);
    });

    // Test with null coordinate
    it('should throw an error when coordinates are null', function() {
        const coordinate = null;
        const zoom = 1;
        assert.throws(() => {
            GeoPoint.toTile(coordinate, zoom);
        }, TypeError);
    });

    // Test with extremely large zoom level
    it('should handle extremely large zoom levels', function() {
        const coordinate = { latitude: 0, longitude: 0 };
        const zoom = 100; // Extremely large zoom level
        const result = GeoPoint.toTile(coordinate, zoom);
        assert.ok(result.x >= 0 && result.y >= 0); // Ensure valid tile indices
    });

    // Test with NaN latitude/longitude
    it('should throw an error for NaN as latitude/longitude', function() {
        const coordinate = { latitude: NaN, longitude: NaN };
        const zoom = 1;
        assert.throws(() => {
            GeoPoint.toTile(coordinate, zoom);
        }, TypeError);
    });

    // Test with Infinity as latitude/longitude
    it('should throw an error for Infinity as latitude/longitude', function() {
        const coordinate = { latitude: Infinity, longitude: -Infinity };
        const zoom = 1;
        assert.throws(() => {
            GeoPoint.toTile(coordinate, zoom);
        }, RangeError);
    });
});