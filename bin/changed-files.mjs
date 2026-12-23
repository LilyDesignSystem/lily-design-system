// Internal to bin/ci and bin/test. Print one repository-relative path per line.
// Keep both sides of a rename so checks watching the old path run too.
import { spawnSync } from "node:child_process";

const paths = ["--", ".", ":(exclude).claude"];
function git(args, optional = false) {
    const result = spawnSync("git", args, {
        cwd: new URL("../", import.meta.url),
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
    });
    if (result.error) throw result.error;
    if (result.status === 0) return result.stdout;
    if (optional && result.status !== null) return "";
    throw new Error(result.stderr.trim() || `git ${args[0]} failed`);
}

function changedFiles(base) {
    const status = git(["status", "--porcelain=v1", "-z", "--no-renames", "-uall", ...paths]);
    const changed = new Set(
        status
            .split("\0")
            .filter(Boolean)
            .map((entry) => entry.slice(3)),
    );
    if (!base && changed.size) return changed;

    // Only the implicit comparisons are optional. A new checkout may have
    // neither a tracking branch nor a parent commit.
    for (const ref of base ? [base] : ["@{upstream}", "HEAD~1"]) {
        const sha = git(
            ["rev-parse", "--verify", "--quiet", "--end-of-options", `${ref}^{commit}`],
            true,
        ).trim();
        if (!sha) {
            if (base) throw new Error(`cannot resolve --base ${base} to a commit`);
            continue;
        }
        const diff = git(["diff", "--name-only", "--no-renames", "-z", `${sha}...HEAD`, ...paths]);
        for (const file of diff.split("\0")) if (file) changed.add(file);
        if (changed.size) break;
    }
    return changed;
}

try {
    const files = [...changedFiles(process.argv[2])].sort();
    // The shell consumes lines and the package runner plan is tab-separated.
    for (const file of files) {
        if (/[\r\n\t]/.test(file)) throw new Error(`unsupported path ${JSON.stringify(file)}`);
    }
    if (files.length) process.stdout.write(files.join("\n") + "\n");
} catch (error) {
    console.error("changed files:", error.message);
    process.exitCode = 1;
}
