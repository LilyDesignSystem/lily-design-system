// bin/check-lighthouse serves the build as GitHub Pages does, checked with a stand-in for Lighthouse.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
    for (const page of ["", "en-us/", "fr-fr/", "components/", "components/button/", "tutorials/"])
        write(`${build}/${page}index.html`, "<p>hello</p>".repeat(100));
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
        JSON.stringify(
            Object.fromEntries(
                ["/en-us/", "/fr-fr/", "/components/", "/components/button/", "/tutorials/"].map(
                    (page) => [page, { performance: 100 }],
                ),
            ),
        ),
    );
    const result = spawnSync(process.execPath, ["bin/check-lighthouse"], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, LIGHTHOUSE: join(root, "lighthouse"), CHROME_PATH: "unused" },
        timeout: 60_000,
    });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /5 pages: OK/);
});
