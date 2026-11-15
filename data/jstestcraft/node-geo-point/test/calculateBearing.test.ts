// Import necessary modules for testing
const assert = require('assert');
const { describe, it } = require('mocha');
const { default: GeoPoint, deg2rad, rad2deg } = require('/UT/dataset/node-geo-point/src/geo-point.ts');

// Auxiliary function to mock GeoPoint objects
function createGeoPoint(lat, lon) {
  return { latitude: lat, longitude: lon };
}

describe('GeoPoint.calculateBearing', () => {
  it('should calculate correct bearing between two points', () => {
    const point1 = createGeoPoint(0, 0);
    const point2 = createGeoPoint(0, 90);
    const bearing = GeoPoint.calculateBearing(point1, point2);
    assert.strictEqual(bearing, 90);
  });

  it('should calculate correct bearing when crossing the meridian', () => {
    const point1 = createGeoPoint(10, -179);
    const point2 = createGeoPoint(10, 179);
    const bearing = GeoPoint.calculateBearing(point1, point2);
    assert.strictEqual(bearing, 90); // Expected to move eastward
  });

  it('should handle points with the same coordinates', () => {
    const point = createGeoPoint(30, 30);
    const bearing = GeoPoint.calculateBearing(point, point);
    assert.strictEqual(bearing, 0); // Undefined behavior, convention is 0
  });

  it('should handle points on different hemispheres', () => {
    const point1 = createGeoPoint(-45, -45);
    const point2 = createGeoPoint(45, 45);
    const bearing = GeoPoint.calculateBearing(point1, point2);
    assert.ok(bearing > 0 && bearing < 180); // Checks if bearing is valid and eastward
  });

  it('should return 0 for points directly north', () => {
    const point1 = createGeoPoint(0, 0);
    const point2 = createGeoPoint(90, 0);
    const bearing = GeoPoint.calculateBearing(point1, point2);
    assert.strictEqual(bearing, 0);
  });

  it('should handle invalid GeoPoint inputs', () => {
    const invalidPoint = { latitude: NaN, longitude: NaN };
    assert.throws(() => GeoPoint.calculateBearing(invalidPoint, invalidPoint), {
      name: 'TypeError'
    });
  });

  it('should produce consistent results for inverse bearing', () => {
    const point1 = createGeoPoint(10, 20);
    const point2 = createGeoPoint(20, 30);
    const bearing1 = GeoPoint.calculateBearing(point1, point2);
    const bearing2 = GeoPoint.calculateBearing(point2, point1);
    assert.strictEqual((bearing1 + 180) % 360, bearing2);
  });

  it('should handle edge cases with large coordinates', () => {
    const point1 = createGeoPoint(89.9999, 179.9999);
    const point2 = createGeoPoint(-89.9999, -179.9999);
    const bearing = GeoPoint.calculateBearing(point1, point2);
    assert.ok(bearing >= 0 && bearing <= 360);
  });

  it('should handle very small coordinate differences', () => {
    const point1 = createGeoPoint(45.0001, 45.0001);
    const point2 = createGeoPoint(45.0002, 45.0002);
    const bearing = GeoPoint.calculateBearing(point1, point2);
    assert.ok(bearing >= 0 && bearing <= 360);
  });
});