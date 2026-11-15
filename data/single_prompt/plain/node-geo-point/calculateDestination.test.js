const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.calculateDestination', function() {
  // Test helper function to compare coordinates with a tolerance
  function assertApproxEqual(actual, expected, tolerance = 1e-6) {
    assert.ok(Math.abs(actual.latitude - expected.latitude) < tolerance, 
      `Latitude ${actual.latitude} should be close to ${expected.latitude}`);
    assert.ok(Math.abs(actual.longitude - expected.longitude) < tolerance,
      `Longitude ${actual.longitude} should be close to ${expected.longitude}`);
  }

  it('should calculate destination north from equator', function() {
    const start = new GeoPoint(0, 0);
    const result = start.calculateDestination(start, 100000, 0); // 100km north
    const expected = new GeoPoint(0.899322, 0);
    assertApproxEqual(result, expected);
  });

  it('should calculate destination east from equator', function() {
    const start = new GeoPoint(0, 0);
    const result = start.calculateDestination(start, 100000, 90); // 100km east
    const expected = new GeoPoint(0, 0.899322);
    assertApproxEqual(result, expected);
  });

  it('should calculate destination northeast from equator', function() {
    const start = new GeoPoint(0, 0);
    const result = start.calculateDestination(start, 100000, 45); // 100km northeast
    const expected = new GeoPoint(0.635976, 0.635976);
    assertApproxEqual(result, expected);
  });

  it('should calculate destination from non-zero point', function() {
    const start = new GeoPoint(40, -73);
    const result = start.calculateDestination(start, 50000, 225); // 50km southwest
    const expected = new GeoPoint(39.640057, -73.640057);
    assertApproxEqual(result, expected);
  });

  it('should handle crossing the 180th meridian', function() {
    const start = new GeoPoint(0, 179);
    const result = start.calculateDestination(start, 200000, 90); // 200km east
    // Should wrap around to -179.xxx
    assert.ok(result.longitude < 0, 'Longitude should be negative after crossing 180th meridian');
    const expected = new GeoPoint(0, -177.201356);
    assertApproxEqual(result, expected);
  });

  it('should handle negative bearings', function() {
    const start = new GeoPoint(0, 0);
    const result = start.calculateDestination(start, 100000, -90); // 100km west
    const expected = new GeoPoint(0, -0.899322);
    assertApproxEqual(result, expected);
  });

  it('should handle string inputs for distance and bearing', function() {
    const start = new GeoPoint(0, 0);
    const result = start.calculateDestination(start, '100000', '90'); // 100km east as strings
    const expected = new GeoPoint(0, 0.899322);
    assertApproxEqual(result, expected);
  });

  it('should return a new GeoPoint instance', function() {
    const start = new GeoPoint(0, 0);
    const result = start.calculateDestination(start, 100000, 0);
    assert(result instanceof GeoPoint, 'Result should be a GeoPoint instance');
    assert.notStrictEqual(result, start, 'Result should be a new instance');
  });
});
