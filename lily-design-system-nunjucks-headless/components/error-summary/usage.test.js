import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { JSDOM } from "jsdom";
import { env } from "../../test/render.js";

// The Usage block in index.md, rendered exactly as published through the package's own Nunjucks environment (tasks.md
// P58-T1, spec/lessons/dhcw-design-system). A copy that renders an empty alert, names it by a heading that is not there, or
// links to a field that is not on the page fails here.

const here = path.dirname(fileURLToPath(import.meta.url));
const doc = readFileSync(path.join(here, "index.md"), "utf-8");

function usageBlock(markdown) {
    const section = markdown.match(/\n## Usage\n([\s\S]*?)(?=\n## |$)/);
    if (!section) throw new Error("index.md has no ## Usage section");
    const block = section[1].match(/```njk\n([\s\S]*?)```/);
    if (!block) throw new Error("the ## Usage section has no njk block");
    return block[1];
}

const renderSnippet = (source) => new JSDOM(env.renderString(source, {})).window.document;

/** What is wrong with a rendered error summary and its fields, as sentences; empty when a copy works. */
function problems(document) {
    const found = [];
    const summary = document.querySelector("div.error-summary[role=alert]");
    if (!summary) return ["no error summary"];
    const titleId = summary.getAttribute("aria-labelledby");
    const title = titleId ? document.getElementById(titleId) : null;
    if (!title || !/^H[1-6]$/.test(title.tagName) || !title.textContent.trim())
        found.push(`aria-labelledby="${titleId}" names no heading with text`);
    const links = [...summary.querySelectorAll("a[href]")];
    if (links.length === 0) found.push("the summary has no error links");
    for (const link of links) {
        const href = link.getAttribute("href");
        const field = href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
        if (!field || !["INPUT", "SELECT", "TEXTAREA"].includes(field.tagName)) {
            found.push(`${href} reaches no field`);
            continue;
        }
        const label = document.querySelector(`label[for="${field.id}"]`);
        if (!label || !label.textContent.trim()) found.push(`${href} has no label`);
        const described = (field.getAttribute("aria-describedby") ?? "")
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent.trim())
            .filter(Boolean);
        if (!described.includes(link.textContent.trim()))
            found.push(`${href}'s field does not repeat "${link.textContent.trim()}"`);
    }
    return found;
}

describe("error-summary: the published Usage block", () => {
    const source = usageBlock(doc);

    it("renders through the real macro, with a named alert and a link to each field", () => {
        const document = renderSnippet(source);
        expect(problems(document)).toEqual([]);
        expect(document.querySelectorAll(".error-summary a[href]")).toHaveLength(2);
        expect(document.getElementById("error-summary-title").textContent).toBe(
            "There is a problem",
        );
    });

    it("fails when the heading is removed", () => {
        const broken = source.replace('title: "There is a problem",', "");
        expect(problems(renderSnippet(broken))).toContain(
            'aria-labelledby="error-summary-title" names no heading with text',
        );
    });

    it("fails when a link's field is missing", () => {
        const broken = source.replace('id="date-of-birth"', 'id="dob"');
        expect(problems(renderSnippet(broken))).toContain("#date-of-birth reaches no field");
    });

    it("fails when the errors are missing, as the old empty call was", () => {
        expect(
            problems(
                renderSnippet(
                    '{% from "components/error-summary/macro.njk" import errorSummary %}{{ errorSummary({ }) }}',
                ),
            ),
        ).toEqual([
            'aria-labelledby="error-summary-title" names no heading with text',
            "the summary has no error links",
        ]);
    });
});
