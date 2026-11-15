// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the module to be tested
const { addRule } = require('/UT/dataset/plural/index');

// Placeholder for rules, assuming it's a global variable or module-level variable
let rules = [];
let plural = "pluralValue"; // Placeholder return value, assuming it should be something specific

describe('addRule function tests', function () {

    beforeEach(function () {
        // Reset the rules array before each test
        rules = [];
    });

    it('should add a rule to the beginning of the rules array', function () {
        const match = 'test';
        const result = 'result';

        const returnedValue = addRule(match, result);

        assert.strictEqual(rules.length, 1, 'The rules array should contain one rule');
        assert.deepStrictEqual(rules[0], [match, result], 'The rule should be added at the start of the array');
        assert.strictEqual(returnedValue, plural, 'The function should return the plural value');
    });

    it('should add multiple rules correctly', function () {
        const match1 = 'test1';
        const result1 = 'result1';
        const match2 = 'test2';
        const result2 = 'result2';

        addRule(match1, result1);
        addRule(match2, result2);

        assert.strictEqual(rules.length, 2, 'The rules array should contain two rules');
        assert.deepStrictEqual(rules[0], [match2, result2], 'The most recent rule should be at the start');
        assert.deepStrictEqual(rules[1], [match1, result1], 'The first rule should now be second');
    });

    it('should handle unexpected inputs gracefully', function () {
        const invalidInputs = [
            [null, null],
            [undefined, undefined],
            [NaN, NaN],
            ['', ''],
            [0, 0],
            [{}, {}],
            [[], []],
            [Infinity, -Infinity],
            [true, false]
        ];

        invalidInputs.forEach(([match, result]) => {
            const returnedValue = addRule(match, result);
            assert.strictEqual(rules.length, 1, 'A rule should be added to the rules array');
            assert.deepStrictEqual(rules[0], [match, result], 'The rule should match the inputs');
            assert.strictEqual(returnedValue, plural, 'The function should return the plural value');
            rules = []; // Reset rules for the next iteration
        });
    });

    it('should handle large number of rules without performance degradation', function () {
        const numRules = 10000;
        for (let i = 0; i < numRules; i++) {
            addRule(`match${i}`, `result${i}`);
        }

        assert.strictEqual(rules.length, numRules, 'The rules array should contain all added rules');
        assert.deepStrictEqual(rules[0], [`match${numRules - 1}`, `result${numRules - 1}`], 'The last added rule should be at the start');
    });

    it('should maintain rules integrity with high-volume operations', function () {
        for (let i = 0; i < 1000; i++) {
            addRule(`test${i}`, `result${i}`);
        }
        // Check the first and last items
        assert.deepStrictEqual(rules[0], ['test999', 'result999'], 'The last added rule should be at the start');
        assert.deepStrictEqual(rules[999], ['test0', 'result0'], 'The first added rule should be at the end');
    });

    it('should throw an error if a non-string match or result is used, if such behavior is needed', function () {
        assert.throws(() => addRule(null, 'result'), TypeError, 'Should throw TypeError for non-string match');
        assert.throws(() => addRule('match', undefined), TypeError, 'Should throw TypeError for non-string result');
    });
});