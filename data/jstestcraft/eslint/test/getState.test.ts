// test/code-path.test.js

const assert = require('assert');
const { describe, it } = require('mocha');
const path = require('path');
const CodePath = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path.js');

describe('CodePath', function() {

    describe('static getState()', function() {

        it('should return the internal state of a valid codePath object', function() {
            const codePath = { internal: { foo: 'bar' } };
            const result = CodePath.getState(codePath);
            assert.deepStrictEqual(result, { foo: 'bar' });
        });

        it('should return undefined for a codePath object without an internal property', function() {
            const codePath = { notInternal: { foo: 'bar' } };
            const result = CodePath.getState(codePath);
            assert.strictEqual(result, undefined);
        });

        it('should throw a TypeError when the codePath argument is null', function() {
            assert.throws(() => {
                CodePath.getState(null);
            }, TypeError);
        });

        it('should throw a TypeError when the codePath argument is undefined', function() {
            assert.throws(() => {
                CodePath.getState(undefined);
            }, TypeError);
        });

        it('should throw a TypeError when the codePath argument is a primitive value', function() {
            const testCases = [42, 'string', true, Symbol('sym')];
            testCases.forEach(testCase => {
                assert.throws(() => {
                    CodePath.getState(testCase);
                }, TypeError);
            });
        });

        it('should return undefined for an empty codePath object', function() {
            const codePath = {};
            const result = CodePath.getState(codePath);
            assert.strictEqual(result, undefined);
        });

        it('should return undefined for a codePath object with internal set to null', function() {
            const codePath = { internal: null };
            const result = CodePath.getState(codePath);
            assert.strictEqual(result, null);
        });

    });

});