const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toGeoJSON', function() {
    it('should return correct GeoJSON for normal coordinates', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060); // New York
        const geoJSON = point.toGeoJSON();
        
        assert.strictEqual(geoJSON.type, 'Point');
        assert.deepStrictEqual(geoJSON.coordinates, [-74.0060, 40.7128]);
    });

    it('should return correct GeoJSON for negative coordinates', function() {
        const point = new geo_point.GeoPoint(-33.8688, 151.2093); // Sydney
        const geoJSON = point.toGeoJSON();
        
        assert.strictEqual(geoJSON.type, 'Point');
        assert.deepStrictEqual(geoJSON.coordinates, [151.2093, -33.8688]);
    });

    it('should return correct GeoJSON for extreme coordinates', function() {
        const point = new geo_point.GeoPoint(90, -180); // North pole edge
        const geoJSON = point.toGeoJSON();
        
        assert.strictEqual(geoJSON.type, 'Point');
        assert.deepStrictEqual(geoJSON.coordinates, [-180, 90]);
    });

    it('should return correct GeoJSON for 0,0 coordinates', function() {
        const point = new geo_point.GeoPoint(0, 0); // Null Island
        const geoJSON = point.toGeoJSON();
        
        assert.strictEqual(geoJSON.type, 'Point');
        assert.deepStrictEqual(geoJSON.coordinates, [0, 0]);
    });

    it('should always have longitude first in coordinates array', function() {
        const point1 = new geo_point.GeoPoint(34.0522, -118.2437); // Los Angeles
        const point2 = new geo_point.GeoPoint(-22.9068, -43.1729); // Rio de Janeiro
        
        assert.strictEqual(point1.toGeoJSON().coordinates[0], -118.2437);
        assert.strictEqual(point2.toGeoJSON().coordinates[0], -43.1729);
    });

    it('should always have type "Point"', function() {
        const point = new geo_point.GeoPoint(51.5074, -0.1278); // London
        assert.strictEqual(point.toGeoJSON().type, 'Point');
    });
});
