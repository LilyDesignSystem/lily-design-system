// .githooks/pre-push checks a push of the monorepo and nothing else, in a scratch repository with a stand-in bin/ci.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

// A hook or a worktree sets GIT_DIR, which would point these commands at the real repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
const zero = "0".repeat(40);

test("pre-push runs bin/ci for monorepo commits and tags, not for exports or deletions", (t) => {
    const root = mkdtempSync(join(tmpdir(), "lily-pre-push-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const git = (...args) =>
        execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
            cwd: root,
            env,
            encoding: "utf8",
        }).trim();
    git("init", "-q");
    // The scratch commits and annotated tag must not require the developer's signing key.
    git("config", "commit.gpgsign", "false");
    git("config", "tag.gpgsign", "false");
    mkdirSync(join(root, "bin"));
    mkdirSync(join(root, ".githooks"));
    copyFileSync(
        new URL("../.githooks/pre-push", import.meta.url),
        join(root, ".githooks/pre-push"),
    );
    const standIn = (name, status) =>
        writeFileSync(join(root, "bin", name), `#!/bin/sh\nexit ${status}\n`, { mode: 0o755 });
    standIn("ci", 7);
    standIn("check-push", 0);
    mkdirSync(join(root, "package"));
    writeFileSync(join(root, "package/index.md"), "export");
    git("add", ".");
    git("commit", "-qm", "monorepo");
    git("tag", "-am", "release", "v1");
    const monorepo = git("rev-parse", "HEAD");
    const tag = git("rev-parse", "v1");
    const exported = git("commit-tree", "HEAD:package", "-m", "export");
    const push = (...shas) =>
        spawnSync("sh", [".githooks/pre-push", "origin", "url"], {
            cwd: root,
            env,
            encoding: "utf8",
            input: shas.map((sha) => `refs/heads/x ${sha} refs/heads/x ${zero}\n`).join(""),
        }).status;
    assert.equal(push(monorepo), 1);
    assert.equal(push(tag), 1);
    assert.equal(push(exported, monorepo), 1);
    assert.equal(push(exported), 0);
    assert.equal(push(zero), 0);
    // bin/check-push stops a push too, and a push that both pass goes out.
    standIn("ci", 0);
    assert.equal(push(monorepo), 0);
    standIn("check-push", 1);
    assert.equal(push(monorepo), 1);
    assert.equal(push(exported), 0);
});
