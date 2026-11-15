// Import necessary modules using CommonJS
const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const fs = require('fs');
const { outputJsonSync } = require('/UT/dataset/node-fs-extra/lib/json/output-json-sync');
const { stringify } = require('/UT/dataset/node-fs-extra/lib/json/stringify');
const { outputFileSync } = require('/UT/dataset/node-fs-extra/lib/json/output-file-sync');

describe('outputJsonSync', function () {

  let outputFileSyncStub, stringifyStub;

  // Setup stubs and mocks
  beforeEach(() => {
    outputFileSyncStub = sinon.stub(outputFileSync);
    stringifyStub = sinon.stub(stringify);
  });

  // Restore stubs and mocks
  afterEach(() => {
    sinon.restore();
  });

  it('should output JSON to a file with correct stringification', function () {
    const file = '/path/to/file.json';
    const data = { key: 'value' };
    const options = {};

    // Arrange
    const expectedString = JSON.stringify(data);
    stringifyStub.withArgs(data, options).returns(expectedString);

    // Act
    outputJsonSync(file, data, options);

    // Assert
    assert.strictEqual(stringifyStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledWith(file, expectedString, options), true);
  });

  it('should throw an error if stringify throws', function () {
    const file = '/path/to/file.json';
    const data = { key: 'value' };
    const options = {};

    // Arrange
    const error = new Error('Stringify Error');
    stringifyStub.withArgs(data, options).throws(error);

    // Act & Assert
    assert.throws(() => {
      outputJsonSync(file, data, options);
    }, error);

    assert.strictEqual(outputFileSyncStub.called, false);
  });

  it('should handle stringification with options', function () {
    const file = '/path/to/file.json';
    const data = { key: 'value' };
    const options = { spaces: 2 };

    // Arrange
    const expectedString = JSON.stringify(data, null, 2);
    stringifyStub.withArgs(data, options).returns(expectedString);

    // Act
    outputJsonSync(file, data, options);

    // Assert
    assert.strictEqual(stringifyStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledWith(file, expectedString, options), true);
  });

  it('should throw an error if outputFileSync throws', function () {
    const file = '/path/to/file.json';
    const data = { key: 'value' };
    const options = {};

    // Arrange
    const expectedString = JSON.stringify(data);
    stringifyStub.withArgs(data, options).returns(expectedString);

    const error = new Error('File Write Error');
    outputFileSyncStub.withArgs(file, expectedString, options).throws(error);

    // Act & Assert
    assert.throws(() => {
      outputJsonSync(file, data, options);
    }, error);
  });

  it('should handle non-object data gracefully', function () {
    const file = '/path/to/file.json';
    const data = 'string data';
    const options = {};

    // Arrange
    const expectedString = JSON.stringify(data);
    stringifyStub.withArgs(data, options).returns(expectedString);

    // Act
    outputJsonSync(file, data, options);

    // Assert
    assert.strictEqual(stringifyStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledWith(file, expectedString, options), true);
  });

  it('should handle null data gracefully', function () {
    const file = '/path/to/file.json';
    const data = null;
    const options = {};

    // Arrange
    const expectedString = JSON.stringify(data);
    stringifyStub.withArgs(data, options).returns(expectedString);

    // Act
    outputJsonSync(file, data, options);

    // Assert
    assert.strictEqual(stringifyStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledWith(file, expectedString, options), true);
  });

  it('should handle undefined data gracefully', function () {
    const file = '/path/to/file.json';
    const data = undefined;
    const options = {};

    // Arrange
    const expectedString = JSON.stringify(data);
    stringifyStub.withArgs(data, options).returns(expectedString);

    // Act
    outputJsonSync(file, data, options);

    // Assert
    assert.strictEqual(stringifyStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledWith(file, expectedString, options), true);
  });

  it('should handle empty string data gracefully', function () {
    const file = '/path/to/file.json';
    const data = '';
    const options = {};

    // Arrange
    const expectedString = JSON.stringify(data);
    stringifyStub.withArgs(data, options).returns(expectedString);

    // Act
    outputJsonSync(file, data, options);

    // Assert
    assert.strictEqual(stringifyStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.calledWith(file, expectedString, options), true);
  });

  // Additional edge cases and error scenarios can be added similarly
});