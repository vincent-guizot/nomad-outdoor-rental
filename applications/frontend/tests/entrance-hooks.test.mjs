import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function loadHook(file, imports, globals = {}) {
  const source = ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const context = { exports: {}, ...globals, require: (name) => {
    assert.ok(name in imports, `Unexpected import: ${name}`);
    return imports[name];
  } };
  vm.runInNewContext(source, context);
  return context.exports;
}

test("banner entrance waits for both viewport visibility and splash completion", () => {
  let inView = false;
  let splashOpen = true;
  let observerOptions;
  const ref = { current: null };
  const { useBannerEntrance } = loadHook("../src/hooks/use-banner-entrance.ts", {
    react: { useRef: () => ref },
    "framer-motion": { useInView: (observed, options) => {
      assert.equal(observed, ref);
      observerOptions = options;
      return inView;
    } },
    "@/store/ui-store": { useUiStore: (select) => select({ splashOpen }) },
  });
  assert.equal(useBannerEntrance().ready, false);
  inView = true;
  assert.equal(useBannerEntrance().ready, false);
  splashOpen = false;
  assert.equal(useBannerEntrance().ready, true);
  inView = false;
  assert.equal(useBannerEntrance().ready, false);
  assert.equal(observerOptions.once, true);
  assert.equal(observerOptions.amount, 0.15);
});

test("page visibility follows browser events and removes its listener on cleanup", () => {
  const listeners = new Map();
  const document = {
    visibilityState: "visible",
    addEventListener: (name, callback) => listeners.set(name, callback),
    removeEventListener: (name) => listeners.delete(name),
  };
  let subscribe;
  let getServerSnapshot;
  const { usePageVisible } = loadHook("../src/hooks/use-page-visible.ts", {
    react: { useSyncExternalStore: (listen, getSnapshot, getServer) => {
      subscribe = listen;
      getServerSnapshot = getServer;
      return getSnapshot();
    } },
  }, { document });
  assert.equal(usePageVisible(), true);
  assert.equal(getServerSnapshot(), true);
  let notifications = 0;
  const cleanup = subscribe(() => { notifications++; });
  document.visibilityState = "hidden";
  listeners.get("visibilitychange")();
  assert.equal(usePageVisible(), false);
  assert.equal(notifications, 1);
  document.visibilityState = "visible";
  listeners.get("visibilitychange")();
  assert.equal(usePageVisible(), true);
  assert.equal(notifications, 2);
  cleanup();
  assert.equal(listeners.size, 0);
});
