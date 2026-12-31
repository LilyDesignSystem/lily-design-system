import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { expect, test } from "vitest";
import { markupOf, top } from "../lib.mjs";

// `@alpinejs/csp` reads expressions with a parser of its own, so that a policy without 'unsafe-eval' can hold. It has no
// template literals, arrow functions, spread, `?.`, `??`, `if`, second statement, globals such as String, or x-html, and it
// sets no property of an element. e2e/csp.spec.ts opens the pages; this reads the handlers that only an event would run
// (tasks.md P108-T4).
const NOT_READ = [
    /`/,
    /=>/,
    /\.\.\./,
    /\?\.(?!\d)/,
    /\?\?/,
    /;/,
    /^\s*(if|const|let|await|return)\b/,
    /(^|[^.\w$])(String|Number|Boolean|Math|JSON|Object|Array|Date|window|document)\b/,
    /\$(el|refs|event)[\w.$]*\s*=[^=]/,
];
const isExpression = (name) =>
    /^(x-|@|:)/.test(name) && !/^x-(ref|for|cloak|id|transition)/.test(name);

function* elements(root) {
    for (const element of root.querySelectorAll("*")) {
        yield element;
        if (element.content) yield* elements(element.content);
    }
}

const packages = readdirSync(top).filter((name) => name.startsWith("lily-design-system-alpine-"));
const files = packages.flatMap((name) => [
    ...(existsSync(join(top, name, "snippet.html")) ? [join(name, "snippet.html")] : []),
    ...(/-headless(-identifiers)?$/.test(name)
        ? readdirSync(join(top, name, "components"))
              .filter((file) => file.endsWith(".html"))
              .map((file) => join(name, "components", file))
        : []),
]);

test("every snippet keeps to the expressions that Alpine's build for strict policies can read", () => {
    const problems = [];
    let read = 0;
    for (const file of files) {
        const { document } = new JSDOM(markupOf(readFileSync(join(top, file), "utf8"))).window;
        for (const element of elements(document))
            for (const { name, value } of element.attributes) {
                if (name === "x-html") problems.push(`${file}: x-html`);
                if (!isExpression(name) && name !== "x-for") continue;
                read += 1;
                if (name.startsWith("x-lily-")) continue; // a selector or a word, not an expression
                const found = NOT_READ.find((rule) => rule.test(value));
                if (found) problems.push(`${file}: ${name}="${value}"`);
            }
    }
    expect(read).toBeGreaterThan(400);
    expect(problems).toEqual([]);
});
