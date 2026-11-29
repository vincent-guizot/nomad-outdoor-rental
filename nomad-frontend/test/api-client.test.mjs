import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);

function clientHarness(adapter) {
  let state = { token: "old", refreshToken: "refresh", logout() { state = { ...state, token: null, refreshToken: null }; } };
  const axios = require("axios").default;
  const wrappedAxios = Object.assign({}, axios, {
    create: (options) => axios.create({ ...options, adapter }),
  });
  const store = { getState: () => state, setState: (patch) => { state = { ...state, ...patch }; } };
  const source = ts.transpileModule(readFileSync(new URL("../src/lib/api-client.ts", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const context = { exports: {}, process, window: {}, require: (name) => name === "axios" ? { ...wrappedAxios, default: wrappedAxios } : { useAuthStore: store } };
  vm.runInNewContext(source, context);
  return { ...context.exports, store };
}

function reply(config, data, status = 200) {
  return { data: { data, success: status < 400, message: "Test response", error: status >= 400 ? { code: "UNAUTHORIZED", details: [] } : null }, status, statusText: "", headers: {}, config };
}

function unauthorized(config) {
  const axios = require("axios");
  return new axios.AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, {}, reply(config, null, 401));
}

test("parallel expired requests share refresh and retry with the new access token", async () => {
  let refreshes = 0;
  const harness = clientHarness(async (config) => {
    if (config.url === "/auth/refresh") {
      refreshes++;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return reply(config, { accessToken: "renewed" });
    }
    if (config.headers.Authorization === "Bearer old") throw unauthorized(config);
    return reply(config, { accepted: config.headers.Authorization === "Bearer renewed" });
  });
  const responses = await Promise.all([harness.apiClient.get("/cart"), harness.apiClient.get("/wishlist")]);
  assert.equal(refreshes, 1);
  assert.ok(responses.every((response) => response.data.data.accepted));
  assert.equal(harness.store.getState().token, "renewed");
});

test("revoked refresh clears the session while transport failure keeps the session retryable", async () => {
  for (const revoked of [true, false]) {
    const harness = clientHarness(async (config) => {
      if (config.url === "/auth/refresh" && !revoked) throw new Error("offline");
      throw unauthorized(config);
    });
    await assert.rejects(harness.apiClient.get("/cart"));
    assert.equal(harness.store.getState().token, revoked ? null : "old");
  }
});

test("a refresh completing after logout cannot restore the session", async () => {
  let harness;
  harness = clientHarness(async (config) => {
    if (config.url === "/auth/refresh") {
      harness.store.getState().logout();
      return reply(config, { accessToken: "renewed" });
    }
    throw unauthorized(config);
  });
  await assert.rejects(harness.apiClient.get("/cart"));
  assert.equal(harness.store.getState().token, null);
});

test("lookup consumers receive every page without losing query filters", async () => {
  const harness = clientHarness(async (config) => {
    assert.equal(config.params.q, "tent");
    const page = Number(config.params.page ?? 1);
    return { ...reply(config, [page]), data: { data: [page], meta: { pagination: { page, limit: 1, total: 3, totalPages: 3 } } } };
  });
  assert.deepEqual([...await harness.unwrapList(harness.apiClient.get("/categories", { params: { q: "tent" } }))], [1, 2, 3]);
});
