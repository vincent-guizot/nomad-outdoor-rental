import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);

function userMenuHarness(session) {
  let open = false;
  let logoutCount = 0;
  let focusCount = 0;
  let closeOutside;
  const themes = [];
  const imports = {
    "react/jsx-runtime": require("react/jsx-runtime"),
    react: {
      useState: () => [open, (next) => { open = typeof next === "function" ? next(open) : next; }],
      useCallback: (callback) => callback,
      useId: () => "profile-panel",
      useRef: () => ({ current: { focus: () => { focusCount++; } } }),
    },
    "next/image": { default: "img" },
    "next/link": { default: "a" },
    "next-themes": { useTheme: () => ({ resolvedTheme: "light", setTheme: (theme) => themes.push(theme) }) },
    "lucide-react": Object.fromEntries(["ChevronDown", "CircleHelp", "LayoutDashboard", "LogIn", "LogOut", "Moon", "ReceiptText", "Sun", "UserRound"].map((name) => [name, name])),
    "@/features/auth/hooks": { useSession: () => session, useLogout: () => () => { logoutCount++; } },
    "@/hooks/use-click-outside": { useClickOutside: (_open, onClose) => { closeOutside = onClose; return { current: null }; } },
    "@/helpers/cn": { cn: (...values) => values.filter(Boolean).join(" ") },
  };
  const context = { exports: {}, require: (name) => {
    assert.ok(name in imports, `Unexpected import: ${name}`);
    return imports[name];
  } };
  const source = ts.transpileModule(readFileSync(new URL("../src/components/layout/user-menu.tsx", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(source, context);
  return { render: () => context.exports.UserMenu(), closeOutside: () => closeOutside(), themes, logoutCount: () => logoutCount, focusCount: () => focusCount };
}

function elements(node) {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap(elements);
  return [node, ...elements(node.props?.children)];
}

test("topbar profile keeps account links, theme control and logout working", () => {
  const menu = userMenuHarness({ ready: true, isLoggedIn: true, user: { name: "Alex Explorer", email: "alex@example.com", title: "Explorer", avatar: null } });
  const trigger = () => elements(menu.render()).find((node) => node.type === "button" && node.props["aria-controls"]);
  assert.equal(trigger().props["aria-expanded"], false);
  trigger().props.onClick();
  assert.deepEqual(elements(menu.render()).filter((node) => node.type === "a").map((node) => node.props.href), ["/account", "/help", "/transactions"]);
  const panel = elements(menu.render()).find((node) => node.props?.id === "profile-panel");
  panel.props.onKeyDown({ key: "Escape" });
  assert.equal(trigger().props["aria-expanded"], false);
  assert.equal(menu.focusCount(), 1);

  trigger().props.onClick();
  menu.closeOutside();
  assert.equal(trigger().props["aria-expanded"], false);
  trigger().props.onClick();
  const buttons = elements(menu.render()).filter((node) => node.type === "button");
  buttons[1].props.onClick();
  assert.deepEqual(menu.themes, ["dark"]);
  assert.equal(trigger().props["aria-expanded"], false);
  trigger().props.onClick();
  elements(menu.render()).filter((node) => node.type === "button").at(-1).props.onClick();
  assert.equal(menu.logoutCount(), 1);
  assert.equal(trigger().props["aria-expanded"], false);

  const adminMenu = userMenuHarness({ ready: true, isLoggedIn: true, user: { name: "Vincent G.", email: "vincent@owner.com", role: "ADMIN", title: "Founder & Owner", avatar: null } });
  elements(adminMenu.render()).find((node) => node.type === "button" && node.props["aria-controls"]).props.onClick();
  assert.deepEqual(elements(adminMenu.render()).filter((node) => node.type === "a").map((node) => node.props.href), ["/admin", "/account", "/help", "/transactions"]);
});

test("guest profile action links to login without exposing account links", () => {
  const menu = userMenuHarness({ ready: true, isLoggedIn: false, user: null });
  const links = elements(menu.render()).filter((node) => node.type === "a");
  assert.deepEqual(links.map((node) => node.props.href), ["/login"]);
  assert.equal(elements(menu.render()).some((node) => node.props?.["aria-controls"]), false);
});
