import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import { isCancelledError, QueryClient } from "@tanstack/react-query";

const require = createRequire(import.meta.url);

function clientHarness(adapter) {
  let state = { token: "old", refreshToken: "refresh", logout() { state = { ...state, token: null, refreshToken: null }; } };
  const axios = require("axios").default;
  const wrappedAxios = Object.assign({}, axios, {
    create: (options) => axios.create({ ...options, adapter }),
  });
  const store = { getState: () => state, setState: (patch) => { state = { ...state, ...patch }; } };
  const source = ts.transpileModule(readFileSync(new URL("../src/services/axios.ts", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const context = { exports: {}, process, window: {}, require: (name) => name === "axios" ? { ...wrappedAxios, default: wrappedAxios } : { useAuthStore: store } };
  vm.runInNewContext(source, context);
  const loadService = (name) => {
    const serviceSource = ts.transpileModule(readFileSync(new URL(`../src/services/${name}.ts`, import.meta.url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const serviceContext = { exports: {}, require: (name) => {
      assert.equal(name, "@/services/axios");
      return context.exports;
    } };
    vm.runInNewContext(serviceSource, serviceContext);
    return serviceContext.exports;
  };
  return { ...context.exports, store, loadService };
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

test("catalog service forwards filters and returns the paginated API envelope", async () => {
  const harness = clientHarness(async (config) => {
    assert.equal(config.url, "/products");
    assert.equal(config.params.category, "tents,backpacks");
    assert.equal(config.params.page, "2");
    assert.equal(config.params.rentable, "true");
    return { ...reply(config, [{ id: "tent" }]), data: { data: [{ id: "tent" }], meta: { pagination: { page: 2, limit: 1, total: 3, totalPages: 3 } } } };
  });
  const { catalogApi } = harness.loadService("catalog");
  const page = await catalogApi.listProducts({ category: ["tents", "backpacks"], page: 2, rentable: true });
  assert.equal(page.items[0].id, "tent");
  assert.equal(page.pagination.page, 2);
  assert.equal(page.pagination.totalPages, 3);
});

test("cancelled requests keep the Axios cancellation instead of becoming network errors", async () => {
  const harness = clientHarness(async (config) => reply(config, {}));
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    harness.apiClient.get("/search", { signal: controller.signal }),
    (error) => require("axios").isCancel(error),
  );
  assert.equal(harness.store.getState().token, "old");
});

test("TanStack cancellation aborts the catalog service transport", async () => {
  let started;
  const ready = new Promise((resolve) => { started = resolve; });
  const harness = clientHarness((config) => new Promise((_resolve, reject) => {
    config.signal.addEventListener("abort", () => reject(new (require("axios").CanceledError)("Cancelled", config)), { once: true });
    started(config);
  }));
  const { catalogApi } = harness.loadService("catalog");
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const queryKey = ["search", "tent"];
  const request = queryClient.fetchQuery({ queryKey, queryFn: ({ signal }) => catalogApi.search("tent", signal) });
  const rejected = assert.rejects(request, isCancelledError);
  const config = await ready;
  assert.equal(config.params.q, "tent");
  await queryClient.cancelQueries({ queryKey });
  await rejected;
  assert.equal(config.signal.aborted, true);
  assert.equal(queryClient.getQueryData(queryKey), undefined);
  queryClient.clear();
});
