const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openApiDocument } = require("../src/common/contract/openapi");
const { loadEnv } = require("../src/common/config/env");
const { responseSchemas } = require("../src/common/contract/response-schemas");

test("OpenAPI references resolve and every operation has a unique ID and concrete response", () => {
  const doc = openApiDocument(loadEnv());
  const ids = new Set();
  function visit(value) {
    if (!value || typeof value !== "object") return;
    if (value.$ref) {
      assert.ok(value.$ref.startsWith("#/"));
      assert.ok(
        value.$ref
          .slice(2)
          .split("/")
          .reduce((node, key) => node?.[key], doc),
        value.$ref,
      );
    }
    Object.values(value).forEach(visit);
  }
  visit(doc);
  for (const [path, methods] of Object.entries(doc.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      assert.ok(!ids.has(operation.operationId), operation.operationId);
      ids.add(operation.operationId);
      assert.ok(responseSchemas[`${method.toUpperCase()} ${path}`]);
      const response = operation.responses[200] ?? operation.responses[201];
      const name = response.content["application/json"].schema.$ref
        .split("/")
        .at(-1);
      assert.ok(doc.components.schemas[name].properties.data);
      assert.ok(operation.responses[500]);
      if (operation.requestBody)
        assert.ok(operation.requestBody.content["application/json"].example);
    }
  }
  assert.equal(ids.size, 78);
  assert.deepEqual(doc.paths["/health"].get.security, []);
  assert.ok(doc.paths["/monitoring"].get.responses[403]);
  assert.ok(doc.paths["/admin/products"].post.responses[403]);
  assert.ok(doc.paths["/auth/logout"].post.requestBody);
  assert.ok(
    doc.paths["/checkout"].post.requestBody.content["application/json"].schema
      .properties.card.properties.cvv,
  );
});
