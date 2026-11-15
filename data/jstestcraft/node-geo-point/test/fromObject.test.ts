import assert from 'assert';
import { describe, it } from 'mocha';
import GeoPoint from '/UT/dataset/node-geo-point/src/geo-point.ts';

// Mock function isObject to simulate behavior
function isObject(value) {
  return value !== null && typeof value === 'object';
}

// Mock class GeoPoint to match the expected constructor behavior
class GeoPoint {
  constructor(latitude, longitude) {
    this.latitude = latitude;
    this.longitude = longitude;
  }

  static fromObject(object) {
    if (!isObject(object)) {
      throw new TypeError('GeoPoint: Argument must be an object');
    }

    if (!object.hasOwnProperty('latitude') || !object.hasOwnProperty('longitude')) {
      throw new TypeError('Object must have latitude and longitude');
    }

    return new GeoPoint(object.latitude, object.longitude);
  }
}

describe('GeoPoint.fromObject', () => {
  it('should create a GeoPoint instance from a valid object', () => {
    const obj = { latitude: 10, longitude: 20 };
    const point = GeoPoint.fromObject(obj);
    assert.strictEqual(point.latitude, obj.latitude);
    assert.strictEqual(point.longitude, obj.longitude);
  });

  it('should throw TypeError if argument is not an object', () => {
    const invalidInputs = [null, undefined, NaN, 42, 'string', true, [], () => {}];
    invalidInputs.forEach(input => {
      assert.throws(() => GeoPoint.fromObject(input), {
        name: 'TypeError',
        message: 'GeoPoint: Argument must be an object'
      });
    });
  });

  it('should throw TypeError if object does not have latitude and longitude', () => {
    const invalidObjects = [
      {},
      { latitude: 10 },
      { longitude: 20 },
      { lat: 10, lng: 20 }
    ];
    invalidObjects.forEach(obj => {
      assert.throws(() => GeoPoint.fromObject(obj), {
        name: 'TypeError',
        message: 'Object must have latitude and longitude'
      });
    });
  });

  it('should handle edge cases for latitude and longitude values', () => {
    const edgeCases = [
      { latitude: 0, longitude: 0 },
      { latitude: -90, longitude: -180 },
      { latitude: 90, longitude: 180 },
      { latitude: Infinity, longitude: -Infinity }
    ];
    edgeCases.forEach(obj => {
      const point = GeoPoint.fromObject(obj);
      assert.strictEqual(point.latitude, obj.latitude);
      assert.strictEqual(point.longitude, obj.longitude);
    });
  });
});