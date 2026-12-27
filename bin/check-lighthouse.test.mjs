// bin/check-lighthouse serves the build as GitHub Pages does, checked with a stand-in for Lighthouse.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

test("text is gzipped for a client that accepts it, and images are not", (t) => {
    const root = mkdtempSync(join(tmpdir(), "lily-lighthouse-test-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const write = (file, text) => {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text, { mode: 0o755 });
    };
    mkdirSync(join(root, "bin"));
    copyFileSync(new URL("check-lighthouse", import.meta.url), join(root, "bin/check-lighthouse"));
    const build = "lilydesignsystem.github.io/build";
    const pages = [
        "/en-us/",
        "/fr-fr/",
        "/components/",
        "/components/button/",
        "/tutorials/",
        "/react/components/button/",
        "/ta-001/roadmap/",
    ];
    for (const page of ["/", ...pages])
        write(`${build}${page}index.html`, "<p>hello</p>".repeat(100));
    write(`${build}/image.png`, "not text");
    write(
        "lighthouse",
        `#!/usr/bin/env node
const fs = require("node:fs");
const http = require("node:http");
const zlib = require("node:zlib");
const url = new URL(process.argv[2]);
const get = (path, accept) =>
    new Promise((resolve) =>
        http.get(new URL(path, url), { headers: accept ? { "accept-encoding": accept } : {} }, (res) => {
            const chunks = [];
            res.on("data", (chunk) => chunks.push(chunk));
            res.on("end", () => resolve([res.headers["content-encoding"], Buffer.concat(chunks)]));
        }),
    );
(async () => {
    const [encoding, body] = await get(url.pathname, "gzip, br");
    const [plain] = await get(url.pathname);
    const [image] = await get("/image.png", "gzip");
    const ok =
        encoding === "gzip" && zlib.gunzipSync(body).toString().startsWith("<p>hello") && !plain && !image;
    const out = process.argv.find((a) => a.startsWith("--output-path=")).slice(14);
    fs.writeFileSync(out, JSON.stringify({ categories: { performance: { score: ok ? 1 : 0 } } }));
})();
`,
    );
    write(
        "lilydesignsystem.github.io/lighthouse-baseline.json",
        JSON.stringify(Object.fromEntries(pages.map((page) => [page, { performance: 100 }]))),
    );
    const result = spawnSync(process.execPath, ["bin/check-lighthouse"], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, LIGHTHOUSE: join(root, "lighthouse"), CHROME_PATH: "unused" },
        timeout: 60_000,
    });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /7 pages: OK/);
});

// A project whose Lighthouse gives each page the next performance score in `scores`, repeating the last.
function scripted(t, scores) {
    const root = mkdtempSync(join(tmpdir(), "lily-lighthouse-test-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const write = (file, text) => {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text, { mode: 0o755 });
    };
    mkdirSync(join(root, "bin"));
    copyFileSync(new URL("check-lighthouse", import.meta.url), join(root, "bin/check-lighthouse"));
    write("lilydesignsystem.github.io/build/index.html", "<p>hello</p>");
    write(
        "lighthouse",
        `#!/usr/bin/env node
const fs = require("node:fs");
const page = new URL(process.argv[2]).pathname;
const seen = ${JSON.stringify(join(root, "seen.json"))};
const counts = fs.existsSync(seen) ? JSON.parse(fs.readFileSync(seen)) : {};
const n = counts[page] ?? 0;
counts[page] = n + 1;
fs.writeFileSync(seen, JSON.stringify(counts));
const scores = ${JSON.stringify(scores)};
const score = page === "/en-us/" ? scores[Math.min(n, scores.length - 1)] / 100 : 1;
const out = process.argv.find((a) => a.startsWith("--output-path=")).slice(14);
fs.writeFileSync(out, JSON.stringify({ categories: { performance: { score } } }));
`,
    );
    const pages = [
        "/en-us/",
        "/fr-fr/",
        "/components/",
        "/components/button/",
        "/tutorials/",
        "/react/components/button/",
        "/ta-001/roadmap/",
    ];
    write(
        "lilydesignsystem.github.io/lighthouse-baseline.json",
        JSON.stringify(Object.fromEntries(pages.map((page) => [page, { performance: 98 }]))),
    );
    const result = spawnSync(process.execPath, ["bin/check-lighthouse"], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, LIGHTHOUSE: join(root, "lighthouse"), CHROME_PATH: "unused" },
        timeout: 60_000,
    });
    return { ...result, seen: JSON.parse(readFileSync(join(root, "seen.json"), "utf8")) };
}

test("one low sample is measured again, and the median of three counts", (t) => {
    const result = scripted(t, [71, 98, 99]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /\/en-us\/ is under 88 .*measuring twice more/);
    assert.equal(result.seen["/en-us/"], 3);
    assert.equal(result.seen["/fr-fr/"], 1);
});

test("a page that stays low still fails", (t) => {
    const result = scripted(t, [71, 99, 72]);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /FAIL \/en-us\/: performance 72, below its baseline of 98 less 10/);
});
