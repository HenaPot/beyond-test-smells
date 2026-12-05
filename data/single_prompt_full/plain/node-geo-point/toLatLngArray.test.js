const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint', function() {
    describe('toLatLngArray()', function() {
        it('should return an array with latitude and longitude in correct order', function() {
            const point = new geo_point.GeoPoint(40.7128, -74.0060); // New York coordinates
            const result = point.toLatLngArray();
            
            assert.strictEqual(Array.isArray(result), true);
            assert.strictEqual(result.length, 2);
            assert.strictEqual(result[0], 40.7128);
            assert.strictEqual(result[1], -74.0060);
        });

        it('should handle positive coordinates correctly', function() {
            const point = new geo_point.GeoPoint(35.6895, 139.6917); // Tokyo coordinates
            const result = point.toLatLngArray();
            
            assert.deepStrictEqual(result, [35.6895, 139.6917]);
        });

        it('should handle negative coordinates correctly', function() {
            const point = new geo_point.GeoPoint(-33.8688, -151.2093); // Sydney coordinates
            const result = point.toLatLngArray();
            
            assert.deepStrictEqual(result, [-33.8688, -151.2093]);
        });

        it('should handle zero coordinates correctly', function() {
            const point = new geo_point.GeoPoint(0, 0); // Null Island coordinates
            const result = point.toLatLngArray();
            
            assert.deepStrictEqual(result, [0, 0]);
        });

        it('should return the same values that were set in constructor', function() {
            const lat = 51.5074;
            const lng = -0.1278;
            const point = new geo_point.GeoPoint(lat, lng); // London coordinates
            const result = point.toLatLngArray();
            
            assert.strictEqual(result[0], lat);
            assert.strictEqual(result[1], lng);
        });
    });
});
