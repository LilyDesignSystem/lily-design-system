import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

import { initContentsNavSpy } from "../../src/LilyBlazorHeadless/wwwroot/contents-nav-spy.js";

test("ContentsNav uses the navigation document and releases its marks on disposal", () => {
    const dom = new JSDOM(
        '<main id="guide"><nav data-spy-root="#guide"><a href="#100%" aria-current="page">Complete</a></nav><h2 id="100%">Complete</h2></main>',
        { pretendToBeVisual: true },
    );
    const nav = dom.window.document.querySelector("nav");
    const link = nav.querySelector("a");
    const seen = [];
    const stop = initContentsNavSpy(nav, { onChange: (id, owner) => seen.push([id, owner]) });
    try {
        assert.equal(link.getAttribute("aria-current"), "true");
        assert.deepEqual(seen, [["100%", nav]]);
        stop();
        assert.equal(link.getAttribute("aria-current"), "page");
        assert.equal(link.hasAttribute("data-active"), false);
    } finally {
        dom.window.close();
    }
});
