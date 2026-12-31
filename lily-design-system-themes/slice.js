// The rules of a theme sheet that a few components need (tasks.md P22-T14). It reads selectors and drops whole rules; it never
// rewrites one, so what is left cascades as it did in the full sheet.
//
// A rule is dropped only when none of its selectors can match a page that uses the named components alone: each needs a class
// that belongs to another component. Rules with no such class (the page, a heading, a language, a data attribute) all stay.
import { parseCss, stripComments } from "./entries.js";

// Split at a separator outside brackets and strings.
function split(text, separators) {
    const parts = [];
    let depth = 0;
    let quote = "";
    let from = 0;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === "\\") i++;
        else if (quote) quote = c === quote ? "" : quote;
        else if (c === '"' || c === "'") quote = c;
        else if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth--;
        else if (!depth && separators.includes(c)) {
            parts.push(text.slice(from, i));
            from = i + 1;
        }
    }
    parts.push(text.slice(from));
    return parts;
}

// The text in the brackets that open at i.
function bracketed(text, i) {
    let depth = 0;
    for (let j = i; j < text.length; j++) {
        if (text[j] === "\\") j++;
        else if (text[j] === '"' || text[j] === "'") j = text.indexOf(text[j], j + 1);
        else if (text[j] === "(" || text[j] === "[") depth++;
        else if ((text[j] === ")" || text[j] === "]") && --depth === 0) return text.slice(i + 1, j);
    }
    throw new Error("unbalanced selector: " + text);
}

/** Can any selector of the list match, when has(class) says which classes the page has? */
export function canMatch(list, has) {
    return split(list, ",").some((selector) => {
        for (let i = 0; i < selector.length; i++) {
            const c = selector[i];
            if (c === "\\") i++;
            else if (c === "[") i += bracketed(selector, i).length + 1;
            else if (c === ".") {
                const name = selector.slice(i + 1).match(/^[\w-]+/)[0];
                if (!has(name)) return false;
                i += name.length;
            } else if (c === "(") {
                const inner = bracketed(selector, i);
                const pseudo = selector.slice(0, i).match(/:([\w-]+)$/)?.[1];
                if (/^(where|is|has|host|slotted)$/.test(pseudo) && !canMatch(inner, has))
                    return false;
                i += inner.length + 1;
            }
        }
        return true;
    });
}

/** Every class that a sheet has a rule for. */
export function classNames(css) {
    const found = new Set();
    const visit = (nodes) => {
        for (const node of nodes) {
            if (node.type === "group") visit(node.children);
            if (
                node.type === "rule" ||
                (node.type === "group" && node.prelude.startsWith("@scope"))
            )
                canMatch(stripComments(node.prelude).replace(/^@scope\s*/, ""), (name) =>
                    found.add(name),
                );
        }
    };
    visit(parseCss(css));
    return found;
}

/** Keeps the rules that a page of these components can match. A name covers its parts: "table" keeps "table-row". */
export function sliceCss(css, components) {
    const names = [...new Set(components)];
    const has = (cls) => names.some((name) => cls === name || cls.startsWith(name + "-"));
    const keyframes = /^@(-webkit-)?keyframes\s+/;
    const used = new Set();
    function keep(nodes) {
        const kept = [];
        for (const node of nodes) {
            if (node.type === "group") {
                const scope = node.prelude.match(/^@scope\s*(?=\()/);
                if (scope && !canMatch(bracketed(node.prelude, scope[0].length), has)) continue;
                const children = keep(node.children);
                if (children.length) kept.push({ ...node, children });
            } else if (node.type === "rule") {
                if (!canMatch(stripComments(node.prelude), has)) continue;
                for (const [, value] of node.body.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g))
                    for (const word of value.split(/[\s,]+/)) used.add(word);
                kept.push(node);
            } else if (node.type !== "space" && node.type !== "comment") kept.push(node); // @keyframes, @property, @layer a, b;
        }
        return kept;
    }
    const tree = keep(parseCss(css));
    const print = (nodes, indent) =>
        nodes
            .filter(
                (node) =>
                    !keyframes.test(node.prelude) ||
                    used.has(node.prelude.replace(keyframes, "").trim()),
            )
            .map((node) =>
                node.type === "group"
                    ? indent +
                      stripComments(node.head).trim() +
                      "\n" +
                      print(node.children, indent + "    ") +
                      indent +
                      "}\n"
                    : indent + stripComments(node.text).trim() + "\n",
            )
            .join("");
    return print(tree, "");
}
