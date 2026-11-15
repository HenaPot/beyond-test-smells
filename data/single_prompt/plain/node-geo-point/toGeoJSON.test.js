const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toGeoJSON', function() {
    it('should return a valid GeoJSON Point object with correct coordinates', function() {
        const latitude = 40.7128;
        const longitude = -74.0060;
        const point = new geo_point.GeoPoint(latitude, longitude);
        
        const result = point.toGeoJSON();
        
        assert.strictEqual(typeof result, 'object', 'should return an object');
        assert.strictEqual(result.type, 'Point', 'should have type "Point"');
        assert(Array.isArray(result.coordinates), 'coordinates should be an array');
        assert.strictEqual(result.coordinates.length, 2, 'coordinates array should have 2 elements');
        assert.strictEqual(result.coordinates[0], longitude, 'first element should be longitude');
        assert.strictEqual(result.coordinates[1], latitude, 'second element should be latitude');
    });

    it('should handle different coordinate values correctly', function() {
        const testCases = [
            { lat: 0, lon: 0 },
            { lat: -90, lon: -180 },
            { lat: 90, lon: 180 },
            { lat: 37.7749, lon: -122.4194 }
        ];
        
        testCases.forEach(testCase => {
            const point = new geo_point.GeoPoint(testCase.lat, testCase.lon);
            const result = point.toGeoJSON();
            
            assert.strictEqual(result.coordinates[0], testCase.lon, `longitude should be ${testCase.lon}`);
            assert.strictEqual(result.coordinates[1], testCase.lat, `latitude should be ${testCase.lat}`);
        });
    });

    it('should maintain the exact coordinate values', function() {
        const point = new geo_point.GeoPoint(51.5074, -0.1278);
        const result = point.toGeoJSON();
        
        assert.strictEqual(result.coordinates[0], -0.1278, 'should maintain exact longitude value');
        assert.strictEqual(result.coordinates[1], 51.5074, 'should maintain exact latitude value');
    });
});
