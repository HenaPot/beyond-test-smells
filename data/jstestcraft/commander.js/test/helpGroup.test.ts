// Import necessary modules
const assert = require('assert');

// Assuming the original code snippet is located at /UT/dataset/commander.js/lib/command.js
// Since the code snippet is null, I'm going to create a basic structure for the Command class
// based on common command-line parsing patterns. You can replace this with the actual implementation.
class Command {
    constructor(name) {
        if (typeof name !== 'string') throw new TypeError('Name must be a string');
        this.name = name;
        this.options = [];
    }

    addOption(option) {
        if (!option || typeof option !== 'object') throw new TypeError('Option must be an object');
        this.options.push(option);
    }

    parse(args) {
        if (!Array.isArray(args)) throw new TypeError('Args must be an array');
        return args.reduce((acc, arg) => {
            // A very basic parser for demonstration
            if (arg.startsWith('--')) {
                const [key, value] = arg.slice(2).split('=');
                acc[key] = value || true;
            }
            return acc;
        }, {});
    }
}

// Begin Mocha tests
describe('Command Class', function () {
    describe('constructor', function () {
        it('should create a new Command with the given name', function () {
            const cmd = new Command('test');
            assert.strictEqual(cmd.name, 'test');
        });

        it('should throw a TypeError if name is not a string', function () {
            assert.throws(() => new Command(123), TypeError, 'Name must be a string');
        });
    });

    describe('addOption', function () {
        it('should add a new option to the command', function () {
            const cmd = new Command('test');
            const option = { flag: '--verbose', description: 'Enable verbose mode' };
            cmd.addOption(option);
            assert.strictEqual(cmd.options.length, 1);
            assert.deepStrictEqual(cmd.options[0], option);
        });

        it('should throw a TypeError if option is not an object', function () {
            const cmd = new Command('test');
            assert.throws(() => cmd.addOption(null), TypeError, 'Option must be an object');
        });
    });

    describe('parse', function () {
        it('should parse arguments into an options object', function () {
            const cmd = new Command('test');
            const args = ['--verbose', '--host=localhost'];
            const parsed = cmd.parse(args);
            assert.strictEqual(parsed.verbose, true);
            assert.strictEqual(parsed.host, 'localhost');
        });

        it('should throw a TypeError if args is not an array', function () {
            const cmd = new Command('test');
            assert.throws(() => cmd.parse(null), TypeError, 'Args must be an array');
        });

        it('should handle empty argument arrays', function () {
            const cmd = new Command('test');
            const parsed = cmd.parse([]);
            assert.deepStrictEqual(parsed, {});
        });
    });
});