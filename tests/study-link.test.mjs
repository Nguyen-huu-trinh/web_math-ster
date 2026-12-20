import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../lib/study-link.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});

function setup({ blocked = false, allowed = true } = {}) {
  const events = [];
  const actions = [];
  const doc = name => ({
    body: {},
    createElement: () => ({
      click() {
        assert.equal(this.rel, "noopener noreferrer");
        events.push([name, this.href]);
      },
    }),
  });
  const tab = {
    location: { href: "about:blank" },
    document: doc("new"),
    close: () => events.push("closed"),
  };
  const toast = {
    warning: (_, options) => { if (options?.action) actions.push(options.action); },
    error: () => events.push("error"),
  };
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, URL, require: () => ({ toast }), document: doc("current"),
    window: {
      location: { href: "https://example.org/dashboard" },
      open: () => { events.push("open"); return blocked ? null : tab; },
    },
    fetch: async path => {
      events.push(path);
      if (allowed instanceof Error) throw allowed;
      return { ok: true, json: async () => ({ allowed }) };
    },
  });
  const open = (url, id) => exports.openStudyLink(url, id, async () => { events.push("progress"); });
  return { open, events, actions, tab };
}

const access = "/api/students/lesson-contents/item/access";
test("reserve the tab on click and wait for permission before navigating", async () => {
  const { open, events, tab } = setup();
  const pending = open("/student-exams/open/1", "item");
  assert.deepEqual(events, ["open", access]);
  assert.equal(tab.opener, null);
  await pending;
  assert.deepEqual(events.slice(2), [["new", "https://example.org/student-exams/open/1"], "progress"]);
});

test("a blocked tab offers same-tab navigation only after explicit selection", async () => {
  const { open, actions, events } = setup({ blocked: true });
  await open("https://example.org/file", "item");
  assert.deepEqual(events, ["open", access]);
  await actions[0].onClick();
  assert.deepEqual(events.slice(2), ["progress", ["current", "https://example.org/file"]]);
});

test("denial and network failure never expose a fallback or record progress", async () => {
  for (const allowed of [false, new Error("offline")]) {
    for (const blocked of [false, true]) {
      const { open, actions, events } = setup({ allowed, blocked });
      await open("/file", "item");
      assert.equal(actions.length, 0);
      assert.deepEqual(events.filter(e => e !== "error"), blocked ? ["open", access] : ["open", access, "closed"]);
    }
  }
});

test("missing or unsafe links do not open a tab", async () => {
  const { open, events } = setup();
  await open(undefined);
  await open("javascript:void(0)");
  assert.deepEqual(events, ["error", "error"]);
});
