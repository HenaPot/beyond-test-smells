const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toGeoJSON', function() {
    it('should return a valid GeoJSON Point object with correct coordinates', function() {
        // Test with positive coordinates
        const point1 = new geo_point.GeoPoint(40.7128, -74.0060);
        const result1 = point1.toGeoJSON();
        
        assert.strictEqual(typeof result1, 'object');
        assert.strictEqual(result1.type, 'Point');
        assert(Array.isArray(result1.coordinates));
        assert.strictEqual(result1.coordinates.length, 2);
        assert.strictEqual(result1.coordinates[0], -74.0060); // longitude
        assert.strictEqual(result1.coordinates[1], 40.7128);  // latitude

        // Test with negative coordinates
        const point2 = new geo_point.GeoPoint(-33.8688, 151.2093);
        const result2 = point2.toGeoJSON();
        
        assert.strictEqual(result2.coordinates[0], 151.2093); // longitude
        assert.strictEqual(result2.coordinates[1], -33.8688); // latitude

        // Test with zero coordinates
        const point3 = new geo_point.GeoPoint(0, 0);
        const result3 = point3.toGeoJSON();
        
        assert.strictEqual(result3.coordinates[0], 0); // longitude
        assert.strictEqual(result3.coordinates[1], 0); // latitude
    });

    it('should maintain the exact coordinate values from the GeoPoint instance', function() {
        const latitude = 34.0522;
        const longitude = -118.2437;
        const point = new geo_point.GeoPoint(latitude, longitude);
        const result = point.toGeoJSON();
        
        assert.strictEqual(result.coordinates[0], longitude);
        assert.strictEqual(result.coordinates[1], latitude);
    });

    it('should always return the correct GeoJSON type "Point"', function() {
        const point = new geo_point.GeoPoint(51.5074, -0.1278);
        const result = point.toGeoJSON();
        
        assert.strictEqual(result.type, 'Point');
    });
});
