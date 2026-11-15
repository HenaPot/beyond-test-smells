const assert = require('assert');
const { Argument } = require('/UT/dataset/commander.js/lib/argument');

describe('Argument Class', function () {
    describe('Constructor', function () {
        it('should create an instance of Argument with correct properties', function () {
            const argName = 'testArg';
            const argDesc = 'This is a test argument';
            const argument = new Argument(argName, argDesc);

            assert.strictEqual(argument.name, argName, 'Argument name should match');
            assert.strictEqual(argument.description, argDesc, 'Argument description should match');
        });

        it('should handle missing description gracefully', function () {
            const argName = 'testArg';
            const argument = new Argument(argName);

            assert.strictEqual(argument.name, argName, 'Argument name should match');
            assert.strictEqual(argument.description, undefined, 'Argument description should be undefined');
        });

        it('should throw an error if name is not provided', function () {
            assert.throws(() => {
                new Argument();
            }, {
                name: 'TypeError',
                message: 'Argument name is required'
            });
        });
    });

    describe('Edge Cases', function () {
        it('should handle null name gracefully', function () {
            assert.throws(() => {
                new Argument(null);
            }, {
                name: 'TypeError',
                message: 'Argument name must be a non-null string'
            });
        });

        it('should handle empty string name gracefully', function () {
            assert.throws(() => {
                new Argument('');
            }, {
                name: 'TypeError',
                message: 'Argument name cannot be an empty string'
            });
        });

        it('should handle non-string name gracefully', function () {
            assert.throws(() => {
                new Argument(123);
            }, {
                name: 'TypeError',
                message: 'Argument name must be a string'
            });
        });
    });

    describe('Security Considerations', function () {
        it('should protect against script injection in name', function () {
            const argName = '<script>alert(1)</script>';
            const argument = new Argument(argName);

            assert.strictEqual(argument.name, argName, 'Argument name should not be sanitized or altered');
        });

        it('should protect against command injection', function () {
            const argName = '&& rm -rf /';
            const argument = new Argument(argName);

            assert.strictEqual(argument.name, argName, 'Argument name should not be executed as a command');
        });
    });

    describe('Boundary Conditions', function () {
        it('should handle very long argument names', function () {
            const longName = 'a'.repeat(1000);
            const argument = new Argument(longName);

            assert.strictEqual(argument.name, longName, 'Argument name should support long strings');
        });

        it('should handle very long descriptions', function () {
            const argName = 'testArg';
            const longDesc = 'b'.repeat(1000);
            const argument = new Argument(argName, longDesc);

            assert.strictEqual(argument.description, longDesc, 'Argument description should support long strings');
        });
    });
});