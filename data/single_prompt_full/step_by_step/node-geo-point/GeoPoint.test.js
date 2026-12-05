const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint', () => {
  describe('constructor', () => {
    it('should create instance with valid coordinates', () => {
      const point = new GeoPoint(40.7128, -74.0060);
      assert.strictEqual(point.latitude, 40.7128);
      assert.strictEqual(point.longitude, -74.0060);
    });

    it('should throw for non-number inputs', () => {
      assert.throws(() => new GeoPoint('40', '-74'), RangeError);
      assert.throws(() => new GeoPoint(null, undefined), RangeError);
    });

    it('should throw for out of range latitude', () => {
      assert.throws(() => new GeoPoint(91, 0), RangeError);
      assert.throws(() => new GeoPoint(-91, 0), RangeError);
    });

    it('should throw for out of range longitude', () => {
      assert.throws(() => new GeoPoint(0, 181), RangeError);
      assert.throws(() => new GeoPoint(0, -181), RangeError);
    });

    it('should accept boundary values', () => {
      const northPole = new GeoPoint(90, 0);
      const southPole = new GeoPoint(-90, 0);
      const dateLine = new GeoPoint(0, 180);
      assert.strictEqual(northPole.latitude, 90);
      assert.strictEqual(southPole.latitude, -90);
      assert.strictEqual(dateLine.longitude, 180);
    });
  });

  describe('fromGeoJSON', () => {
    it('should create from valid GeoJSON', () => {
      const geojson = { type: 'Point', coordinates: [-74.0060, 40.7128] };
      const point = GeoPoint.fromGeoJSON(geojson);
      assert.strictEqual(point.latitude, 40.7128);
      assert.strictEqual(point.longitude, -74.0060);
    });

    it('should throw for invalid GeoJSON', () => {
      assert.throws(() => GeoPoint.fromGeoJSON(null), TypeError);
      assert.throws(() => GeoPoint.fromGeoJSON({}), TypeError);
      assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Polygon', coordinates: [] }), TypeError);
      assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point', coordinates: [] }), TypeError);
    });
  });

  describe('fromObject', () => {
    it('should create from valid object', () => {
      const obj = { latitude: 40.7128, longitude: -74.0060 };
      const point = GeoPoint.fromObject(obj);
      assert.strictEqual(point.latitude, 40.7128);
      assert.strictEqual(point.longitude, -74.0060);
    });

    it('should throw for invalid object', () => {
      assert.throws(() => GeoPoint.fromObject(null), TypeError);
      assert.throws(() => GeoPoint.fromObject({}), TypeError);
      assert.throws(() => GeoPoint.fromObject({ lat: 40, lng: -74 }), TypeError);
    });
  });

  describe('fromLatLngArray/fromLngLatArray', () => {
    it('should create from valid arrays', () => {
      const latLng = [40.7128, -74.0060];
      const lngLat = [-74.0060, 40.7128];
      
      const point1 = GeoPoint.fromLatLngArray(latLng);
      assert.strictEqual(point1.latitude, 40.7128);
      assert.strictEqual(point1.longitude, -74.0060);
      
      const point2 = GeoPoint.fromLngLatArray(lngLat);
      assert.strictEqual(point2.latitude, 40.7128);
      assert.strictEqual(point2.longitude, -74.0060);
    });

    it('should throw for invalid arrays', () => {
      assert.throws(() => GeoPoint.fromLatLngArray(null), TypeError);
      assert.throws(() => GeoPoint.fromLatLngArray([40]), TypeError);
      assert.throws(() => GeoPoint.fromLngLatArray(['a', 'b']), RangeError);
    });
  });

  describe('calculateDistance', () => {
    it('should calculate distance between points', () => {
      const nyc = new GeoPoint(40.7128, -74.0060);
      const london = new GeoPoint(51.5074, -0.1278);
      const distance = GeoPoint.calculateDistance(nyc, london);
      assert.ok(distance > 5500000 && distance < 5600000); // ~5570 km
    });

    it('should return 0 for same point', () => {
      const point = new GeoPoint(40.7128, -74.0060);
      assert.strictEqual(GeoPoint.calculateDistance(point, point), 0);
    });
  });

  describe('calculateBearing', () => {
    it('should calculate bearing between points', () => {
      const point1 = new GeoPoint(0, 0);
      const point2 = new GeoPoint(1, 1);
      const bearing = GeoPoint.calculateBearing(point1, point2);
      assert.ok(bearing > 44 && bearing < 46); // ~45 degrees
    });
  });

  describe('calculateDestination', () => {
    it('should calculate destination point', () => {
      const start = new GeoPoint(51.4778, -0.0015); // Greenwich
      const destination = GeoPoint.calculateDestination(start, 1000, 90); // 1km east
      assert.ok(destination.longitude > -0.0015); // Should be east of start
      assert.ok(Math.abs(destination.latitude - 51.4778) < 0.0001); // Latitude should be nearly same
    });
  });

  describe('conversion methods', () => {
    const point = new GeoPoint(40.7128, -74.0060);

    it('should convert to GeoJSON', () => {
      const geojson = point.toGeoJSON();
      assert.strictEqual(geojson.type, 'Point');
      assert.deepStrictEqual(geojson.coordinates, [-74.0060, 40.7128]);
    });

    it('should convert to object', () => {
      const obj = point.toObject();
      assert.strictEqual(obj.latitude, 40.7128);
      assert.strictEqual(obj.longitude, -74.0060);
    });

    it('should convert to array formats', () => {
      assert.deepStrictEqual(point.toLatLngArray(), [40.7128, -74.0060]);
      assert.deepStrictEqual(point.toLngLatArray(), [-74.0060, 40.7128]);
    });

    it('should convert to string', () => {
      assert.strictEqual(point.toString(), '40.7128,-74.0060');
    });

    it('should convert to tile coordinates', () => {
      const tile = point.toTile(10);
      assert.ok(typeof tile.x === 'number');
      assert.ok(typeof tile.y === 'number');
    });
  });

  describe('adjustPrecision', () => {
    it('should adjust coordinate precision', () => {
      const point = new GeoPoint(40.7128123, -74.0060567);
      const adjusted = point.adjustPrecision(4);
      assert.strictEqual(adjusted.latitude, 40.7128);
      assert.strictEqual(adjusted.longitude, -74.0061);
    });
  });
});
