// Behaviour test for src/LilyBlazorHeadless/wwwroot/direction.js (tasks.md P68-T1).
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/direction.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

const { isRtl } = await import("../../src/LilyBlazorHeadless/wwwroot/direction.js");

test("isRtl reads the element's computed direction", () => {
    const { document } = new JSDOM('<!doctype html><p style="direction: rtl">a</p><p>b</p>').window;
    const [rtl, ltr] = document.querySelectorAll("p");
    assert.equal(isRtl(rtl), true);
    assert.equal(isRtl(ltr), false);
});
