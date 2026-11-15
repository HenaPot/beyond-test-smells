// Importing the required modules
const assert = require('assert');
const util = require('util');
const path = require('path');

// Absolute path import of the module to be tested
const { uneval } = require('/UT/dataset/node-uneval/index.js');

// Mocha test suite for the uneval function
describe('uneval', () => {
    describe('Primitive Values', () => {
        it('should return "null" for null', () => {
            assert.strictEqual(uneval(null), "null");
        });

        it('should return "undefined" for undefined', () => {
            assert.strictEqual(uneval(undefined), "undefined");
        });

        it('should return "NaN" for NaN', () => {
            assert.strictEqual(uneval(NaN), "NaN");
        });

        it('should return "Infinity" for Infinity', () => {
            assert.strictEqual(uneval(Infinity), "Infinity");
        });

        it('should return "-Infinity" for -Infinity', () => {
            assert.strictEqual(uneval(-Infinity), "-Infinity");
        });

        it('should correctly uneval numbers', () => {
            assert.strictEqual(uneval(42), util.inspect(42));
            assert.strictEqual(uneval(0), util.inspect(0));
        });

        it('should correctly uneval strings', () => {
            assert.strictEqual(uneval("Hello"), util.inspect("Hello"));
            assert.strictEqual(uneval(""), util.inspect(""));
        });

        it('should correctly uneval booleans', () => {
            assert.strictEqual(uneval(true), util.inspect(true));
            assert.strictEqual(uneval(false), util.inspect(false));
        });

        it('should correctly uneval functions', () => {
            function exampleFunction() { return 1; }
            assert.strictEqual(uneval(exampleFunction), `(${exampleFunction.toString()})`);
        });
    });

    describe('Objects and Complex Types', () => {
        it('should throw error on circular references', () => {
            const obj = {};
            obj.circular = obj;
            assert.throws(() => uneval(obj), /Circular references detected/);
        });

        it('should correctly uneval arrays', () => {
            const arr = [1, 'two', null];
            const result = uneval(arr);
            assert.strictEqual(result, `[${arr.map(util.inspect).join(",")}]`);
        });

        it('should correctly uneval arrays with nested objects', () => {
            const arr = [1, { key: 'value' }];
            const result = uneval(arr);
            assert.strictEqual(result, `[${util.inspect(1)},{"key":"value"}]`);
        });

        it('should correctly uneval Date objects', () => {
            const date = new Date('2023-01-01T00:00:00.000Z');
            const result = uneval(date);
            assert.strictEqual(result, `(new Date('${date.toString()}'))`);
        });

        it('should correctly uneval plain objects', () => {
            const obj = { a: 1, b: 'test' };
            const result = uneval(obj);
            assert.strictEqual(result, `({"a":1,"b":"test"})`);
        });

        it('should correctly uneval empty object', () => {
            const obj = {};
            const result = uneval(obj);
            assert.strictEqual(result, `({})`);
        });

        it('should correctly uneval objects with various key types', () => {
            const obj = { 1: 'number', 'key': 'string' }; // number keys are coerced to strings in JSON
            const result = uneval(obj);
            assert.strictEqual(result, `({"1":"number","key":"string"})`);
        });
    });

    describe('Security and Edge Cases', () => {
        it('should handle large numbers', () => {
            const largeNumber = Number.MAX_SAFE_INTEGER;
            assert.strictEqual(uneval(largeNumber), util.inspect(largeNumber));
        });

        it('should handle small numbers', () => {
            const smallNumber = Number.MIN_SAFE_INTEGER;
            assert.strictEqual(uneval(smallNumber), util.inspect(smallNumber));
        });

        it('should handle path traversal strings safely', () => {
            const pathStr = "../../../etc/passwd";
            assert.strictEqual(uneval(pathStr), util.inspect(pathStr));
        });

        it('should not evaluate malicious constructed objects', () => {
            // Simulate potentially harmful object
            const maliciousObj = { toString: () => 'prototype pollution' };
            const result = uneval(maliciousObj);
            assert.strictEqual(result, `({"toString":"prototype pollution"})`);
        });

        it('should handle extremely deep arrays to prevent stack overflow', function() {
            const deepArray = [];
            let ref = deepArray;
            for (let i = 0; i < 10000; i++) ref = ref[0] = [];
            assert.doesNotThrow(() => uneval(deepArray));
        });

        it('should handle unsafe data patterns (e.g. ReDoS)', () => {
            const regexStr = "(a+)+";
            assert.strictEqual(uneval(regexStr), util.inspect(regexStr));
        });
    });
});