const assert = require("node:assert/strict");
const { responseSchemas, ErrorEnvelope } = require("../../src/common/contract/response-schemas");

function verifyContract(method, pathname, status, body) {
  const path = pathname.split("?")[0];
  const exact = `${method.toUpperCase()} ${path}`;
  const operation = responseSchemas[exact] ? exact : Object.keys(responseSchemas).find((key) => {
    const [verb, template] = key.split(" ");
    return verb === method.toUpperCase() && new RegExp(`^${template.replace(/\{\w+\}/g, "[^/]+")}$`).test(path);
  });
  const schema = status >= 400 ? ErrorEnvelope : responseSchemas[operation];
  if (schema) {
    const parsed = schema.safeParse(body);
    assert.ok(parsed.success, `${method} ${pathname} ${status}: ${JSON.stringify(parsed.error?.issues.slice(0, 3))}`);
  }
  return operation;
}

module.exports = { verifyContract };
