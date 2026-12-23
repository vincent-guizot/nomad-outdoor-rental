import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const transpile = (file) => ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function splashHarness(pathname = "/") {
  const styles = { exports: {} };
  vm.runInNewContext(transpile("../src/styles/animations.ts"), styles);
  const listeners = new Map();
  const navigations = [];
  const body = { style: { overflow: "auto" } };
  const dialog = {
    open: false, closes: 0, scrollTop: 0, clientHeight: 800, scrollHeight: 800,
    showModal() { this.open = true; },
    close() { this.open = false; this.closes++; listeners.get("close")?.(); },
    addEventListener(name, handler) { listeners.set(name, handler); },
    removeEventListener(name) { listeners.delete(name); },
  };
  let effect;
  let refIndex = 0;
  let exiting = false;
  let scrolls = 0;
  let splashOpen = true;
  const refs = [{ current: dialog }, { current: false }, { current: undefined }];
  const context = {
    exports: {}, document: { body }, window: { location: { pathname }, scrollTo: () => { scrolls++; } },
    require: (name) => {
      if (name === "react/jsx-runtime") return require(name);
      if (name === "react") return {
        useRef: () => refs[refIndex++],
        useState: () => [exiting, (value) => { exiting = value; }],
        useCallback: (callback) => callback,
        useEffect: (callback) => { effect ??= callback; },
      };
      if (name === "next/navigation") return { useRouter: () => ({ push: (href) => navigations.push(href) }) };
      if (name === "framer-motion") return { m: { dialog: "dialog" } };
      if (name === "@/styles/animations") return styles.exports;
      if (name === "@/store/ui-store") return { useUiStore: (select) => select({ setSplashOpen: (open) => { splashOpen = open; } }) };
      return { __esModule: true, default: "img", ArrowRight: "svg", BookOpen: "svg", Logo: "Logo", ThemeSelect: "ThemeSelect", SocialLinks: "SocialLinks", Button: "Button" };
    },
  };
  vm.runInNewContext(transpile("../src/components/layout/splash-screen.tsx"), context);
  const render = () => { refIndex = 0; return context.exports.SplashScreen(); };
  const initial = render();
  const cleanup = effect();
  function buttons(node) {
    if (!node || typeof node !== "object") return [];
    if (Array.isArray(node)) return node.flatMap(buttons);
    return [...(node.type === "Button" ? [node] : []), ...buttons(node.props?.children)];
  }
  return { initial, render, buttons: buttons(initial), dialog, listeners, navigations, body, cleanup, scrolls: () => scrolls, splashOpen: () => splashOpen };
}

test("splash moves up and fades before the native dialog closes", () => {
  const h = splashHarness();
  assert.equal(h.dialog.open, true);
  assert.equal(h.body.style.overflow, "hidden");
  h.buttons[0].props.onClick();
  const exiting = h.render();
  assert.equal(exiting.props.animate, "exit");
  assert.equal(exiting.props.variants.exit.y, "-100%");
  assert.equal(exiting.props.variants.exit.opacity, 0);
  assert.equal(h.dialog.closes, 0);
  assert.equal(h.splashOpen(), true);
  exiting.props.onAnimationComplete("visible");
  assert.equal(h.dialog.open, true);
  exiting.props.onAnimationComplete("exit");
  assert.equal(h.dialog.open, false);
  assert.equal(h.splashOpen(), false);
  assert.equal(h.body.style.overflow, "auto");
  assert.equal(h.scrolls(), 0);
  h.cleanup();
});

test("journal navigation waits for the exit animation and ignores repeated actions", () => {
  const h = splashHarness();
  h.buttons[1].props.onClick();
  h.buttons[0].props.onClick();
  assert.deepEqual(h.navigations, []);
  assert.equal(h.dialog.open, true);
  h.render().props.onAnimationComplete("exit");
  assert.deepEqual(h.navigations, ["/journal"]);
  assert.equal(h.dialog.closes, 1);
  h.cleanup();
});

test("Escape and scroll gestures both wait for the same animated exit", () => {
  for (const trigger of ["escape", "wheel"]) {
    const h = splashHarness();
    let prevented = false;
    const event = { deltaY: 100, preventDefault: () => { prevented = true; } };
    if (trigger === "escape") h.initial.props.onCancel(event);
    else h.listeners.get("wheel")(event);
    assert.equal(prevented, true);
    assert.equal(h.dialog.open, true);
    assert.equal(h.dialog.closes, 0);
    const exiting = h.render();
    assert.equal(exiting.props.animate, "exit");
    exiting.props.onAnimationComplete("exit");
    assert.equal(h.dialog.open, false);
    h.cleanup();
  }
});
