import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);

function scrollerHarness({ reducedMotion = false } = {}) {
  const listeners = new Map();
  const calls = [];
  let state;
  let effect;
  let resize;
  let disconnected = false;
  const track = {
    clientWidth: 600, scrollWidth: 820, scrollLeft: 0,
    addEventListener: (name, listener) => listeners.set(name, listener),
    removeEventListener: (name) => listeners.delete(name),
    scrollBy(options) {
      calls.push(options);
      this.scrollLeft = Math.max(0, Math.min(this.scrollWidth - this.clientWidth, this.scrollLeft + options.left));
      listeners.get("scroll")();
    },
  };
  const imports = {
    "react/jsx-runtime": require("react/jsx-runtime"),
    react: {
      useRef: () => ({ current: track }),
      useId: () => "category-track",
      useState: (initial) => [state ??= initial, (next) => { state = typeof next === "function" ? next(state) : next; }],
      useEffect: (callback) => { effect = callback; },
    },
    "next/image": { default: "img" },
    "next/link": { default: "a" },
    "lucide-react": { ChevronLeft: "ChevronLeft", ChevronRight: "ChevronRight" },
  };
  const context = {
    exports: {},
    window: { matchMedia: () => ({ matches: reducedMotion }) },
    ResizeObserver: class {
      constructor(callback) { resize = callback; }
      observe(element) { assert.equal(element, track); }
      disconnect() { disconnected = true; }
    },
    require: (name) => { assert.ok(name in imports, `Unexpected import: ${name}`); return imports[name]; },
  };
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL("../src/components/home/category-scroller.tsx", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, context);
  const categories = Array.from({ length: 8 }, (_, id) => ({ id, slug: `category-${id}`, name: `Category ${id}`, icon: "camping" }));
  function elements(node) {
    if (!node || typeof node !== "object") return [];
    if (Array.isArray(node)) return node.flatMap(elements);
    return [node, ...elements(node.props?.children)];
  }
  const buttons = () => elements(context.exports.CategoryScroller({ categories })).filter((node) => node.type === "button");
  buttons();
  const cleanup = effect();
  return { track, calls, buttons, resize: () => resize(), cleanup, disconnected: () => disconnected, listeners };
}

test("category arrows move the track in both directions and reflect the ends", () => {
  const scroller = scrollerHarness();
  assert.equal(scroller.buttons()[0].props.disabled, true);
  assert.equal(scroller.buttons()[1].props.disabled, false);
  scroller.buttons()[1].props.onClick();
  assert.equal(scroller.calls[0].left, 600);
  assert.equal(scroller.track.scrollLeft, 220);
  assert.equal(scroller.buttons()[0].props.disabled, false);
  assert.equal(scroller.buttons()[1].props.disabled, true);
  scroller.buttons()[0].props.onClick();
  assert.equal(scroller.calls[1].left, -600);
  assert.equal(scroller.track.scrollLeft, 0);
});

test("category controls respond to resizing, respect reduced motion and clean up", () => {
  const scroller = scrollerHarness({ reducedMotion: true });
  scroller.buttons()[1].props.onClick();
  assert.equal(scroller.calls[0].behavior, "instant");
  scroller.track.scrollLeft = 0;
  scroller.track.clientWidth = scroller.track.scrollWidth;
  scroller.resize();
  assert.ok(scroller.buttons().every((button) => button.props.disabled));
  scroller.cleanup();
  assert.equal(scroller.disconnected(), true);
  assert.equal(scroller.listeners.size, 0);
});
