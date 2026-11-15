const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toLngLatArray', function() {
    it('should return an array with longitude first and latitude second', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060); // New York coordinates
        const result = point.toLngLatArray();
        
        assert(Array.isArray(result), 'Result should be an array');
        assert.strictEqual(result.length, 2, 'Array should have exactly 2 elements');
        assert.strictEqual(result[0], -74.0060, 'First element should be longitude');
        assert.strictEqual(result[1], 40.7128, 'Second element should be latitude');
    });

    it('should handle negative coordinates correctly', function() {
        const point = new geo_point.GeoPoint(-33.8688, 151.2093); // Sydney coordinates
        const result = point.toLngLatArray();
        
        assert.strictEqual(result[0], 151.2093, 'Should handle positive longitude');
        assert.strictEqual(result[1], -33.8688, 'Should handle negative latitude');
    });

    it('should handle zero coordinates correctly', function() {
        const point = new geo_point.GeoPoint(0, 0); // Null Island coordinates
        const result = point.toLngLatArray();
        
        assert.strictEqual(result[0], 0, 'Should handle zero longitude');
        assert.strictEqual(result[1], 0, 'Should handle zero latitude');
    });

    it('should maintain precision of coordinates', function() {
        const point = new geo_point.GeoPoint(51.5074, -0.1278); // London coordinates
        const result = point.toLngLatArray();
        
        assert.strictEqual(result[0], -0.1278, 'Should maintain longitude precision');
        assert.strictEqual(result[1], 51.5074, 'Should maintain latitude precision');
    });
});
