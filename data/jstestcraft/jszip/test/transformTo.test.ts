const assert = require('assert');
const utils = require('/UT/dataset/jszip/lib/utils.js');

// Mocked dependencies
utils.checkSupport = function(outputType) {
    if (outputType !== 'string' && outputType !== 'number') {
        throw new Error('Unsupported output type');
    }
};

utils.getTypeOf = function(input) {
    if (typeof input === 'string') {
        return 'string';
    }
    if (typeof input === 'number') {
        return 'number';
    }
    return 'unknown';
};

// Mocked transform matrix
const transform = {
    'string': {
        'string': (input) => input,
        'number': (input) => Number(input),
    },
    'number': {
        'string': (input) => input.toString(),
        'number': (input) => input
    }
};

describe('utils.transformTo', () => {

    it('should return empty string when input is undefined', () => {
        const result = utils.transformTo('string', undefined);
        assert.strictEqual(result, '');
    });

    it('should return the input when outputType is undefined', () => {
        const result = utils.transformTo(undefined, 'test');
        assert.strictEqual(result, 'test');
    });

    it('should throw an error for unsupported output type', () => {
        assert.throws(() => {
            utils.transformTo('unsupported', 'input');
        }, /Unsupported output type/);
    });

    it('should transform string to string correctly', () => {
        const result = utils.transformTo('string', 'text');
        assert.strictEqual(result, 'text');
    });

    it('should transform string to number correctly', () => {
        const result = utils.transformTo('number', '123');
        assert.strictEqual(result, 123);
    });

    it('should transform number to string correctly', () => {
        const result = utils.transformTo('string', 123);
        assert.strictEqual(result, '123');
    });

    it('should return the number when input and outputType are both number', () => {
        const result = utils.transformTo('number', 123);
        assert.strictEqual(result, 123);
    });

    it('should throw error when inputType is unknown', () => {
        utils.getTypeOf = function(input) {
            return 'unknown';
        };
        assert.throws(() => {
            utils.transformTo('string', {});
        }, /Cannot read property 'string' of undefined/);
    });

    it('should handle edge cases with various types of inputs', () => {
        assert.strictEqual(utils.transformTo('string', ''), '');
        assert.strictEqual(utils.transformTo('string', null), '');
        assert.strictEqual(utils.transformTo('string', NaN), 'NaN');
        assert.strictEqual(utils.transformTo('string', Infinity), 'Infinity');
    });

});