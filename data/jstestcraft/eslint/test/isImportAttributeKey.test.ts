const assert = require("assert");
const { isImportAttributeKey } = require("/UT/dataset/eslint/lib/rules/utils/ast-utils.js");

describe("isImportAttributeKey", function () {
    describe("Static import/re-export scenario", function () {
        it("should return true for a node that is the key in ImportAttribute", function () {
            const node = { parent: { type: "ImportAttribute", key: {} } };
            node.parent.key = node;
            assert.strictEqual(isImportAttributeKey(node), true);
        });

        it("should return false if the parent is not of type ImportAttribute", function () {
            const node = { parent: { type: "Property", key: {} } };
            assert.strictEqual(isImportAttributeKey(node), false);
        });

        it("should return false if the parent.key is not the node itself", function () {
            const node = { parent: { type: "ImportAttribute", key: {} } };
            assert.strictEqual(isImportAttributeKey(node), false);
        });
    });

    describe("Dynamic import scenario", function () {
        it("should return true for a valid dynamic import with shorthand key", function () {
            const node = { parent: { type: "Property", key: {}, value: {}, shorthand: true, method: false, parent: { type: "ObjectExpression" } } };
            node.parent.key = node;
            assert.strictEqual(isImportAttributeKey(node), true);
        });

        it("should return true for a valid dynamic import with shorthand value", function () {
            const node = { parent: { type: "Property", key: {}, value: {}, shorthand: true, method: false, parent: { type: "ObjectExpression" } } };
            node.parent.value = node;
            assert.strictEqual(isImportAttributeKey(node), true);
        });

        it("should return false if parent type is not Property", function () {
            const node = { parent: { type: "ImportAttribute", key: {}, value: {}, shorthand: true, method: false, parent: { type: "ObjectExpression" } } };
            node.parent.key = node;
            assert.strictEqual(isImportAttributeKey(node), false);
        });

        it("should return false if parent key and shorthand are false", function () {
            const node = { parent: { type: "Property", key: {}, value: {}, shorthand: false, method: false, parent: { type: "ObjectExpression" } } };
            node.parent.key = node;
            assert.strictEqual(isImportAttributeKey(node), false);
        });

        it("should return false if parent key matches node but parent is computed", function () {
            const node = { parent: { type: "Property", key: {}, computed: true, parent: { type: "ObjectExpression" } } };
            node.parent.key = node;
            assert.strictEqual(isImportAttributeKey(node), false);
        });
    });

    describe("Nested key scenario", function () {
        it("should return true for nested key within ImportExpression's options", function () {
            const node = { parent: { type: "Property", key: {}, value: {}, shorthand: true, method: false, parent: { type: "ObjectExpression", parent: { type: "ImportExpression", options: {} } } } };
            node.parent.key = node;
            node.parent.parent.parent.options = node.parent.parent;
            assert.strictEqual(isImportAttributeKey(node), true);
        });

        it("should return true for nested key within another Property", function () {
            const nestedNode = { parent: { type: "Property", key: {}, value: {}, shorthand: true, method: false, parent: { type: "ObjectExpression", parent: { type: "Property", value: {} } } } };
            nestedNode.parent.key = nestedNode;

            const objectExpressionParent = nestedNode.parent.parent.parent;
            objectExpressionParent.value = nestedNode.parent.parent;

            assert.strictEqual(isImportAttributeKey(objectExpressionParent.key), true);
        });

        it("should return false for invalid nested key scenario", function () {
            const node = { parent: { type: "Property", key: {}, value: {}, shorthand: true, method: false, parent: { type: "ObjectExpression", parent: { type: "Property", value: {} } } } };
            node.parent.key = node;

            const objectExpressionParent = node.parent.parent.parent;
            objectExpressionParent.value = node.parent.parent;

            assert.strictEqual(isImportAttributeKey(objectExpressionParent.key), false);
        });
    });

    describe("Edge cases", function () {
        it("should return false if node is null", function () {
            assert.strictEqual(isImportAttributeKey(null), false);
        });

        it("should return false if node is undefined", function () {
            assert.strictEqual(isImportAttributeKey(undefined), false);
        });

        it("should return false if parent is missing", function () {
            const node = {};
            assert.strictEqual(isImportAttributeKey(node), false);
        });

        it("should return false for invalid parent structure", function () {
            const node = { parent: { type: "UnknownType" } };
            assert.strictEqual(isImportAttributeKey(node), false);
        });

        it("should throw an error if node is not an object", function () {
            assert.throws(() => isImportAttributeKey("string"), TypeError);
            assert.throws(() => isImportAttributeKey(123), TypeError);
            assert.throws(() => isImportAttributeKey([]), TypeError);
        });

        it("should handle large nested structures gracefully", function () {
            const deepNode = { parent: {} };
            let currentParent = deepNode;

            for (let i = 0; i < 1000; i++) {
                const newParent = { key: currentParent };
                currentParent.parent = newParent;
                currentParent = newParent;
            }

            assert.strictEqual(isImportAttributeKey(deepNode), false);
        });
    });
});