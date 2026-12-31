// Parse CSS text into a tree of nodes, keeping every byte: a node's text is exactly the source it came from.
export function parseCss(text) {
    let i = 0;
    const n = text.length;
    function skipString(q) {
        i++;
        while (i < n && text[i] !== q) {
            if (text[i] === "\\") i++;
            i++;
        }
        i++;
    }
    // Read a block body starting just after "{"; returns index just after the matching "}".
    function matchBrace() {
        let depth = 1;
        while (i < n && depth > 0) {
            const c = text[i];
            if (c === "/" && text[i + 1] === "*") {
                const e = text.indexOf("*/", i + 2);
                i = e < 0 ? n : e + 2;
                continue;
            }
            if (c === '"' || c === "'") {
                skipString(c);
                continue;
            }
            if (c === "{") depth++;
            else if (c === "}") depth--;
            i++;
        }
        if (depth > 0) throw new Error("unbalanced braces");
        return i;
    }
    function parseList(end) {
        const nodes = [];
        while (i < end) {
            const start = i;
            // whitespace
            while (i < end && /\s/.test(text[i])) i++;
            if (i >= end) {
                if (i > start) nodes.push({ type: "space", text: text.slice(start, i) });
                break;
            }
            if (i > start) nodes.push({ type: "space", text: text.slice(start, i) });
            const s = i;
            if (text[i] === "/" && text[i + 1] === "*") {
                const e = text.indexOf("*/", i + 2);
                if (e < 0) throw new Error("unterminated comment");
                i = e + 2;
                nodes.push({ type: "comment", text: text.slice(s, i) });
                continue;
            }
            if (text[i] === "}") throw new Error("unexpected } at " + i);
            // prelude up to { or ;
            while (i < end) {
                const c = text[i];
                if (c === "/" && text[i + 1] === "*") {
                    const e = text.indexOf("*/", i + 2);
                    i = e + 2;
                    continue;
                }
                if (c === '"' || c === "'") {
                    skipString(c);
                    continue;
                }
                if (c === "{" || c === ";") break;
                if (c === "}") throw new Error("unexpected } in prelude at " + i);
                i++;
            }
            if (i >= end) throw new Error("unterminated prelude at " + s);
            const prelude = text.slice(s, i).trim();
            if (text[i] === ";") {
                i++;
                nodes.push({ type: "statement", prelude, text: text.slice(s, i) });
                continue;
            }
            i++;
            const bodyStart = i;
            const isGroup =
                /^@(layer|media|scope|container|supports|document|starting-style)\b/.test(prelude);
            if (isGroup) {
                const close = (() => {
                    const save = i;
                    const e = matchBrace();
                    i = save;
                    return e - 1;
                })();
                const children = parseList(close);
                i = close + 1;
                nodes.push({
                    type: "group",
                    prelude,
                    head: text.slice(s, bodyStart),
                    tail: "}",
                    children,
                    text: text.slice(s, i),
                });
            } else {
                matchBrace();
                nodes.push({
                    type: prelude.startsWith("@") ? "at" : "rule",
                    prelude,
                    body: text.slice(bodyStart, i - 1),
                    text: text.slice(s, i),
                });
            }
        }
        return nodes;
    }
    return parseList(n);
}

export function serialize(nodes) {
    return nodes
        .map((x) => (x.type === "group" ? x.head + serialize(x.children) + x.tail : x.text))
        .join("");
}

// ---------------------------------------------------------------------------------------------------------------------
// Split theme entries (tasks.md P96-T3, P96-T10). Every reference theme is cut, rule by rule, into the entries below.
// Each rule lands in exactly one entry, so the entries together hold every rule of the full theme once and no base rule
// is duplicated. bin/generate-theme-entries writes the size table; the package build writes dist/{slug}/{entry}.css.
// Never edit an entry by hand: change the full theme in themes/, or the classification here.
// ---------------------------------------------------------------------------------------------------------------------

// The entries in their one cascade (load) order. "needs" lists the entries that must load before it, transitively closed
// by prerequisites(); "foundations" is optional for every entry (page defaults a host page may opt out of).
export const ENTRIES = [
    {
        name: "tokens",
        needs: [],
        about: "The two token layers, the derived --lily-* tokens and every custom-property-only rule (writing systems, brand, links, timing, density variables). No selectors that style an element.",
    },
    {
        name: "foundations",
        needs: ["tokens"],
        about: "Page defaults: html and body, text size and motion preferences, focus not obscured, overflow guards for bare elements, print. Optional: leave it out to keep a host page's own defaults.",
    },
    {
        name: "controls",
        needs: ["tokens"],
        about: "The keyboard focus ring, inputs and search fields, buttons and their density, selects, segments, toggles, checkboxes and radios, target-size floors, forced colours.",
    },
    {
        name: "forms",
        needs: ["tokens", "controls"],
        about: "Form, field, fieldset, label, hint, error message and summary, character counter, group fieldsets, structured form parts.",
    },
    {
        name: "typography",
        needs: ["tokens"],
        about: "Links, headings and editorial text: headline, body text, blockquote, caption, code, kbd, screen-reader text.",
    },
    {
        name: "layout",
        needs: ["tokens"],
        about: "Containers, stacks and grids, the grail layout, header and footer landmarks, sidebars, scrollers and splitters.",
    },
    {
        name: "lists",
        needs: ["tokens"],
        about: "Content lists: check, do and don't, summary, description, task, step, timeline, collection and sortable lists.",
    },
    {
        name: "navigation",
        needs: ["tokens", "controls"],
        about: "Navigation landmarks and lists: breadcrumb, pagination, contents, tree, nest and rail navigation, navigation menu, tab bar, skip and back links, quick exit.",
    },
    {
        name: "menus",
        needs: ["tokens", "controls"],
        about: "Menus and menu items, context and dropdown menus, menu groups, cascader, hamburger menu, action groups.",
    },
    {
        name: "alerts",
        needs: ["tokens", "controls"],
        about: "Alerts, banners, callouts, notifications and toasts, the shared alert layout, cookie banner.",
    },
    {
        name: "dialogs",
        needs: ["tokens", "controls"],
        about: "Dialogs, drawers and sheets, popovers, popups, tooltips and coachmarks, the lightbox.",
    },
    {
        name: "tables",
        needs: ["tokens"],
        about: "Plain, data, calendar, kanban and gantt tables, with their container queries.",
    },
    {
        name: "content",
        needs: ["tokens"],
        about: "Everything else in the catalog: cards and panels, views, badges and tags, progress, media, charts, mockups, clinical views and records.",
    },
    {
        name: "helpers",
        needs: ["tokens", "controls", "forms", "tables", "menus", "dialogs"],
        about: "The helper packages: data grid, kanban board, gantt chart, calendar, filter, colour picker, markdown and org editors, the page-header pickers and date-time picker.",
    },
    {
        name: "record-editor",
        needs: ["tokens", "controls", "forms"],
        about: "The Record Editor: its fields, control rows, actions and dialog. Loads after forms, whose field, label, hint and error rules it shares.",
    },
];

// The one cascade order: a consumer's reset layer goes before these, its overrides after.
export const LAYERS = ["lily-theme-default", "lily-theme-selected", "lily", "lily-shared"];

export const ENTRY_NAMES = ENTRIES.map((e) => e.name);
const ORDER = new Map(ENTRY_NAMES.map((n, i) => [n, i]));

// Every entry that must load before name, in cascade order (not including name itself).
export function prerequisites(name) {
    const seen = new Set();
    const visit = (n) => {
        for (const d of ENTRIES.find((e) => e.name === n).needs) {
            if (!seen.has(d)) {
                seen.add(d);
                visit(d);
            }
        }
    };
    visit(name);
    return ENTRY_NAMES.filter((n) => seen.has(n));
}

// Helper packages: their class prefixes are not catalog slugs.
const HELPER_PREFIXES = [
    "data-grid",
    "kanban-board",
    "gantt-chart",
    "calendar-view",
    "filter",
    "color-picker",
    "markdown-editor",
    "org-editor",
    "date-time-picker",
    "theme-picker",
    "locale-picker",
    "text-size-picker",
    "time-zone-picker",
    "search-picker",
    "link-picker",
    "settings-picker",
    "share-picker",
    "motion-picker",
    "menu-picker",
    "picker-bar",
];

// Catalog slug -> entry, first match wins. A slug no pattern names is "content".
const SLUG_ENTRIES = [
    ["content", /^(tool-call|chat-message)/],
    [
        "forms",
        /^(form|inline-edit-form|field|fieldset|label|hint|character-counter|error-message|error-summary|repeatable-fieldset|range-fieldset|date-field|quantity-input-div|data-filter-form)$/,
    ],
    [
        "tables",
        /^(table|data-table|calendar-table|kanban-table|gantt-table|calendar-(year|month|week|day)-table)(-|$)/,
    ],
    [
        "dialogs",
        /^(dialog|alert-dialog|timeout-dialog|popconfirm-dialog|file-dialog|lightbox-dialog|popover|popup|tooltip|coachmark|contextual-help|overlay-container|drawer|slide-out-drawer|sheet|hover-card|floating-panel)$/,
    ],
    [
        "menus",
        /^(menu|menu-item|menu-group|context-menu|context-menu-item|dropdown-menu|tree-menu|command|cascader|hamburger-menu|menu-bar|menu-bar-button|action-group)$/,
    ],
    [
        "navigation",
        /(-nav$|^(breadcrumb|pagination|contents|section|tree|accordion|chat)-list(-item)?$|^pagination-link$|^navigation-menu$|^nest-|^rail-|^(skip|back|quick-exit|section)-link$|^go-to-|^tab-bar|^tab-panel$)/,
    ],
    ["lists", /-list(-item)?$/],
    [
        "alerts",
        /^(alert|banner|notification|toast|sonner|summary-box|warning-text)$|-banner$|-callout$|^banner-box|^medical-banner/,
    ],
    [
        "layout",
        /^(container|container-with-fixed-width|container-with-fluid-width|padding-reset|flex-stack|grid|masonry|separator|tile|sidebar|aspect-ratio-container|framer|article-layout|content-block|header|footer|scroll-area|horizontal-scroller|scroller|scroller-base|scroller-video|scroll-bar|affix|visible|resizable|split-view|splitter)$|^grail-layout/,
    ],
    [
        "typography",
        /^(headline|hero-headline|section-heading|body-text|byline|blockquote|end-notes|related-content|caption|footnote|citation|kbd|kbd-shortcut|code|code-block|inset-text|character|clamp-text|screen-reader-span|middle-truncation|mark)$/,
    ],
    [
        "controls",
        /^(input|button|select|option|combobox|listbox|autosuggest|tree-select|switch-button|toggle-button|icon-button|float-button|split-button|file-upload|slider|wheel-picker|calendar-range-picker|numeric-rating-scale-picker|input-group|button-group|segment-group|segment-group-item|toggle-group|checkbox-group|radio-group|dial-group|tag-group|action-bar|tool-bar|task-bar|chat-composer|tag-input-div|pin-input-div|password-input-or-text-input-div|accordion-checkbox)$|-input$|-button$|-radio-group$|^theme-select|^multi-select|^select-with-extras|^action-bar-|^tool-bar-|^task-bar-|^dial$/,
    ],
];

// Banner section -> [default entry for a rule with no class hook, pinned]. A pinned section goes whole to its entry.
const SECTIONS = [
    [/^(Lily theme|Theme:)/, "tokens"],
    [/^Colour scheme roles/, "tokens"],
    [/^Tokens & primitives/, "controls"],
    [/^(Inputs|Buttons|Segments)/, "controls"],
    [/^Views/, "content"],
    [/^Links/, "typography"],
    [/^Lists/, "lists"],
    [/^Tables/, "tables"],
    [/^(Cards|Progress|Avatars|Hero|Mockups|Charts|Misc)/, "content"],
    [/^Banners/, "alerts"],
    [/^Forms/, "forms"],
    [/^Layout/, "layout"],
    [/^Dialogs/, "dialogs"],
    [/^Menus/, "menus"],
    [/^Pickers/, "controls"],
    [/^Editorial typography/, "typography"],
    [/^Scrolling/, "layout"],
    [/^Bilingual/, "typography"],
    [/^Print/, "foundations", true],
    [/^Group fieldsets/, "controls"],
    [/^Joined buttons/, "controls", true],
    [/^Focus ring inside a clipping box/, "tables"],
    [/^WCAG 2\.2 target-size/, "controls", true],
    [/^Coarse pointer targets/, "controls", true],
    [/^(Brand colour|Link colour)/, "tokens"],
    [/^Header colours/, "layout"],
    [/^(Hero content|Whole-card link|Page feedback|Expander trigger)/, "content"],
    [/^Whole-item link/, "lists"],
    [/^(Nest navigation|Rail navigation|Quick exit|Overflow navigation)/, "navigation"],
    [/^(Cookie banner|Alert layout)/, "alerts"],
    [/^Lightbox dialog/, "dialogs"],
    [/^Sortable list/, "lists"],
    [/^Logo slot/, "layout"],
    [/^Overflow guards/, "foundations"],
    [/^Scoped overflow/, "foundations"],
    [/^Helper packages/, "helpers", true],
    [/^Container queries/, "layout"],
    [/^(Focus not obscured|Text size and motion)/, "foundations"],
    [/^Forced colours/, "controls", true],
    [/^(Writing systems|Timing scale)/, "foundations"],
    [/^Filter builder/, "helpers", true],
    [/^Clinical summaries/, "content"],
    [/^Color picker, Markdown editor/, "helpers", true],
    [/^Checkbox sizes/, "controls"],
    [/^(Staff density|Normal and roomier)/, "foundations"],
    [/^Component motion/, "foundations"],
    [/^Navigation hooks/, "menus"],
    [/^Clinical value floor/, "content", true],
];

function sectionOf(title) {
    for (const [re, entry, pinned] of SECTIONS)
        if (re.test(title)) return { entry, pinned: !!pinned };
    throw new Error("theme section not classified for split entries: " + title);
}

function bannerTitle(comment) {
    const m = comment.match(/^\/\*\s*=+\s*\n\s*\*\s*(.+)/);
    return m ? m[1].trim() : null;
}

export function entryOfClass(cls, slugs) {
    if (/^record-editor(-|$)/.test(cls)) return "record-editor";
    for (const p of HELPER_PREFIXES) if (cls === p || cls.startsWith(p + "-")) return "helpers";
    let slug = null;
    for (const s of slugs)
        if (cls === s || cls.startsWith(s + "-")) {
            slug = s;
            break;
        }
    if (slug === null) return "content";
    for (const [entry, re] of SLUG_ENTRIES) if (re.test(slug)) return entry;
    return "content";
}

// Text with its comments removed (strings kept), and the blank lines they leave.
export function stripComments(text) {
    let out = "";
    let q = null;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) {
            out += c;
            if (c === "\\") out += text[++i] ?? "";
            else if (c === q) q = null;
            continue;
        }
        if (c === '"' || c === "'") q = c;
        if (c === "/" && text[i + 1] === "*") {
            const end = text.indexOf("*/", i + 2);
            i = end < 0 ? text.length : end + 1;
            continue;
        }
        out += c;
    }
    return out.replace(/[ \t]+$/gm, "").replace(/\n{2,}/g, "\n");
}

const classesIn = (prelude) =>
    [...prelude.replace(/\[[^\]]*\]/g, "").matchAll(/\.(-?[a-z_][a-z0-9_-]*)/gi)].map((m) => m[1]);

// Split text at commas outside brackets, parentheses and strings.
function splitTop(text) {
    const out = [];
    let depth = 0,
        start = 0,
        q = null;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) {
            if (c === "\\") i++;
            else if (c === q) q = null;
            continue;
        }
        if (c === '"' || c === "'") q = c;
        else if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth--;
        else if (c === "," && depth === 0) {
            out.push(text.slice(start, i));
            start = i + 1;
        }
    }
    out.push(text.slice(start));
    return out;
}

// The selector items of a prelude, each with the text that rebuilds a prelude from a subset of them. A prelude that is a
// list splits at its commas; a single selector splits inside its first :where() or :is() that holds a list, keeping the
// text before and after it (":where(form) :where(.a, .b)" gives ".a" and ".b" with ":where(form) :where(" ... ")").
function selectorItems(prelude) {
    const top = splitTop(prelude);
    if (top.length > 1) return { items: top, rebuild: (xs) => xs.map((x) => x.trim()).join(",\n") };
    let best = null;
    const re = /:(where|is)\(/g;
    let m;
    while ((m = re.exec(prelude))) {
        let depth = 1,
            i = m.index + m[0].length;
        const start = i;
        for (; i < prelude.length && depth > 0; i++) {
            if (prelude[i] === "(") depth++;
            else if (prelude[i] === ")") depth--;
        }
        const inner = prelude.slice(start, i - 1);
        if (!best && splitTop(inner).length > 1) best = { start, end: i - 1, inner };
    }
    if (!best) return { items: [prelude], rebuild: (xs) => xs.join("") };
    const before = prelude.slice(0, best.start),
        after = prelude.slice(best.end);
    return {
        items: splitTop(best.inner),
        context: before + after,
        rebuild: (xs) => before + xs.map((x) => x.trim()).join(", ") + after,
    };
}

// Declarations of a rule body, top level only (nested rules skipped).
function declarations(body) {
    const out = [];
    let depth = 0,
        start = 0,
        q = null;
    for (let i = 0; i < body.length; i++) {
        const c = body[i];
        if (q) {
            if (c === "\\") i++;
            else if (c === q) q = null;
            continue;
        }
        if (c === '"' || c === "'") {
            q = c;
            continue;
        }
        if (c === "/" && body[i + 1] === "*") {
            const e = body.indexOf("*/", i + 2);
            i = e + 1;
            continue;
        }
        if (c === "(") depth++;
        else if (c === ")") depth--;
        else if (c === "{")
            return null; // nested rule: not a plain declaration list
        else if (c === ";" && depth === 0) {
            out.push(body.slice(start, i));
            start = i + 1;
        }
    }
    out.push(body.slice(start));
    return out.map((d) => d.replace(/\/\*[\s\S]*?\*\//g, "").trim()).filter(Boolean);
}

function onlyCustomProperties(node) {
    if (node.type !== "rule") return false;
    const decls = declarations(node.body);
    return decls !== null && decls.length > 0 && decls.every((d) => d.startsWith("--"));
}

// Split one theme into its entries: returns { entries: Map entry -> CSS text (entries with no rule omitted), leaves }.
// slugs: the catalog slugs of components.tsv.
export function splitTheme(css, slugs, slug = "theme") {
    const sorted = [...slugs].sort((a, b) => b.length - a.length);
    const tree = parseCss(css);
    // The theme's own header comment (provenance and licence) heads every entry.
    const header = tree.find((x) => x.type === "comment")?.text ?? "";
    let section = { entry: "tokens", pinned: false };
    const keyframeUsers = new Map();
    const leaves = [];
    const earliest = (classes) => {
        let best = null;
        for (const c of classes) {
            const e = entryOfClass(c, sorted);
            if (best === null || ORDER.get(e) < ORDER.get(best)) best = e;
        }
        return best;
    };

    // One node becomes one leaf, or one per entry when its selector list names hooks of several entries.
    function classify(node, inherited) {
        if (section.pinned) return [{ entry: section.entry, text: node.text }];
        if (node.type === "at") {
            if (/^@property\b/.test(node.prelude)) return [{ entry: "tokens", text: node.text }];
            if (/^@(-webkit-)?keyframes\b/.test(node.prelude))
                return [{ entry: null, text: node.text }];
            if (/^@font-face\b/.test(node.prelude))
                return [{ entry: "foundations", text: node.text }];
            return [{ entry: section.entry, text: node.text }];
        }
        if (
            onlyCustomProperties(node) &&
            classesIn(node.prelude).length === 0 &&
            inherited.length === 0
        )
            return [{ entry: "tokens", text: node.text }];
        const { items, context = "", rebuild } = selectorItems(node.prelude);
        const byEntry = new Map();
        for (const item of items) {
            const classes = [...inherited, ...classesIn(context), ...classesIn(item)];
            const e = classes.length ? earliest(classes) : section.entry;
            if (!byEntry.has(e)) byEntry.set(e, []);
            byEntry.get(e).push(item);
        }
        if (byEntry.size === 1) return [{ entry: [...byEntry.keys()][0], text: node.text }];
        const block = node.text.slice(node.text.indexOf("{", node.prelude.length));
        return ENTRY_NAMES.filter((e) => byEntry.has(e)).map((e) => ({
            entry: e,
            items: byEntry.get(e),
            text: rebuild(byEntry.get(e)) + " " + block,
        }));
    }

    // Flatten to leaves in source order, each with its wrapping groups and the comments and space just before it.
    function flatten(nodes, ancestors, inherited) {
        let leading = "";
        for (const x of nodes) {
            if (x.type === "space") {
                leading += x.text;
                continue;
            }
            if (x.type === "comment") {
                const t = x.text === header ? null : bannerTitle(x.text);
                if (t) section = sectionOf(t);
                leading += x.text;
                continue;
            }
            if (x.type === "group") {
                flatten(
                    x.children,
                    [...ancestors, x],
                    [...inherited, ...(/^@scope\b/.test(x.prelude) ? classesIn(x.prelude) : [])],
                );
            } else if (x.type === "statement") {
                leaves.push({ node: x, text: x.text, ancestors, leading, entry: "tokens" });
            } else {
                classify(x, inherited).forEach((part, i) => {
                    leaves.push({
                        node: x,
                        text: part.text,
                        items: part.items,
                        ancestors,
                        leading: i ? "\n" : leading,
                        entry: part.entry,
                        section: section.entry,
                    });
                    if (part.entry)
                        for (const m of (x.body || "").matchAll(
                            /animation(?:-name)?\s*:\s*([^;}]+)/g,
                        ))
                            for (const name of m[1].split(/[\s,]+/))
                                if (!keyframeUsers.has(name)) keyframeUsers.set(name, part.entry);
                });
            }
            leading = "";
        }
    }
    flatten(tree, [], []);
    for (const leaf of leaves)
        if (leaf.entry === null)
            leaf.entry =
                keyframeUsers.get(
                    leaf.node.prelude.replace(/^@(-webkit-)?keyframes\s+/, "").trim(),
                ) ?? leaf.section;

    // The entries keep the full theme's cascade whatever subset loads. Each run of consecutive rules of one entry goes in
    // its own sub-layer, in source order: rules of @layer lily in lily.{entry}-{n}, and those of @layer lily-shared (the
    // shared sections, which beat every component rule) in lily-shared.{entry}-{n}. The tokens
    // entry declares every sub-layer in source order, so rules of two entries keep their order whichever file loads first.
    const runs = { lily: [], "lily-shared": [] };
    const runCount = new Map();
    let last = null;
    for (const leaf of leaves) {
        if (leaf.node.type === "statement") {
            last = null;
            continue;
        }
        const layerAt = leaf.ancestors.findIndex((g) => /^@layer\b/.test(g.prelude));
        let base;
        if (layerAt < 0) base = "lily-shared";
        else if (/^@layer\s+lily\s*$/.test(leaf.ancestors[layerAt].prelude)) base = "lily";
        else if (/^@layer\s+lily-shared\s*$/.test(leaf.ancestors[layerAt].prelude))
            base = "lily-shared";
        else {
            last = null;
            continue;
        } // the two token layers stay as they are
        if (!last || last.entry !== leaf.entry || last.base !== base) {
            const key = base + "." + leaf.entry;
            const k = (runCount.get(key) ?? 0) + 1;
            runCount.set(key, k);
            last = { entry: leaf.entry, base, name: key + "-" + k };
            runs[base].push(last.name);
        }
        leaf.run = last.name;
        leaf.layerAt = layerAt;
    }
    // Entries carry no comments but the theme's header (its provenance and licence): they are for pages, and the full
    // theme keeps every explanation.
    function emit(entry) {
        let out = "";
        let open = []; // keys of the open wrappers
        for (const leaf of leaves) {
            if (leaf.entry !== entry) continue;
            const chain = leaf.ancestors.map((g, i) =>
                i === leaf.layerAt
                    ? { key: leaf.run, head: "@layer " + leaf.run + " {" }
                    : { key: g, head: g.head },
            );
            if (leaf.run && leaf.layerAt < 0)
                chain.unshift({ key: leaf.run, head: "@layer " + leaf.run + " {" });
            let common = 0;
            while (
                common < open.length &&
                common < chain.length &&
                open[common] === chain[common].key
            )
                common++;
            for (let i = open.length; i > common; i--) out += "\n" + "    ".repeat(i - 1) + "}";
            open = open.slice(0, common);
            for (let i = common; i < chain.length; i++) {
                out += "\n" + "    ".repeat(i) + stripComments(chain[i].head).trim();
                open.push(chain[i].key);
            }
            out += "\n" + "    ".repeat(chain.length) + stripComments(leaf.text);
        }
        for (let i = open.length; i > 0; i--) out += "\n" + "    ".repeat(i - 1) + "}";
        return out;
    }

    const result = new Map();
    for (const { name } of ENTRIES) {
        let body = emit(name).trim();
        if (name === "tokens")
            body =
                "@layer " +
                runs.lily.join(", ") +
                ";\n@layer " +
                runs["lily-shared"].join(", ") +
                ";\n" +
                body;
        if (!body) continue;
        result.set(
            name,
            header +
                '\n/* Split entry "' +
                name +
                '" of ' +
                slug +
                ".css, generated by bin/generate-theme-entries from the full theme;" +
                " never edit it by hand. Load after: " +
                (prerequisites(name).join(", ") || "nothing") +
                ". */\n" +
                "@layer " +
                LAYERS.join(", ") +
                ";\n" +
                body +
                "\n",
        );
    }
    return { entries: result, leaves, runs };
}

const DECLARED = /(?:^|[;{\s])(--[A-Za-z0-9_-]+)\s*:/g;
const READ_BARE = /var\(\s*(--[A-Za-z0-9_-]+)\s*\)/g;
const names = (text, re) => new Set([...text.matchAll(re)].map((m) => m[1]));

// What bin/check-theme-entries asserts of one theme's split; returns one line per problem.
export function checkSplit(css, slugs, slug = "theme") {
    const problems = [];
    const { entries, leaves } = splitTheme(css, slugs, slug);
    // Every rule of the full theme is in exactly one entry, or split by its selector list across entries with nothing
    // lost or added; no rule is in two entries.
    const byNode = new Map();
    for (const leaf of leaves) {
        if (!byNode.has(leaf.node)) byNode.set(leaf.node, []);
        byNode.get(leaf.node).push(leaf);
    }
    for (const [node, parts] of byNode) {
        if (parts.length === 1) {
            if (parts[0].text !== node.text)
                problems.push(slug + ": a rule changed in the split: " + node.prelude.slice(0, 60));
            continue;
        }
        if (new Set(parts.map((p) => p.entry)).size !== parts.length)
            problems.push(slug + ": a rule is in one entry twice: " + node.prelude.slice(0, 60));
        const got = parts.flatMap((p) => p.items.map((x) => x.trim())).sort();
        const want = selectorItems(node.prelude)
            .items.map((x) => x.trim())
            .sort();
        if (JSON.stringify(got) !== JSON.stringify(want))
            problems.push(
                slug + ": a split rule lost or gained a selector: " + node.prelude.slice(0, 60),
            );
        const block = node.text.slice(node.text.indexOf("{", node.prelude.length));
        for (const p of parts)
            if (!p.text.endsWith(block))
                problems.push(
                    slug + ": a split rule changed its declarations: " + node.prelude.slice(0, 60),
                );
    }
    // Each entry holds its rules, in source order, and nothing was dropped on the way out.
    for (const [name, text] of entries) {
        let at = 0;
        for (const leaf of leaves.filter((l) => l.entry === name)) {
            const found = text.indexOf(stripComments(leaf.text), at);
            if (found < 0) {
                problems.push(
                    slug + "/" + name + ": lost or reordered a rule: " + leaf.text.slice(0, 60),
                );
                break;
            }
            at = found + stripComments(leaf.text).length;
        }
    }
    // Each entry parses back into the same text.
    for (const [name, text] of entries) {
        try {
            if (serialize(parseCss(text)) !== text)
                problems.push(slug + "/" + name + ": does not parse back to itself");
        } catch (e) {
            problems.push(slug + "/" + name + ": does not parse: " + e.message);
        }
    }
    // A custom property an entry reads without a fallback, and that the theme declares, is declared by the entry or by an
    // entry it needs: a token never lives in a later entry.
    const declaredAnywhere = names(css, DECLARED);
    for (const [name, text] of entries) {
        const have = new Set();
        for (const n of [...prerequisites(name), name])
            for (const v of names(entries.get(n) ?? "", DECLARED)) have.add(v);
        const missing = [...names(text, READ_BARE)].filter(
            (v) => declaredAnywhere.has(v) && !have.has(v),
        );
        if (missing.length)
            problems.push(
                slug +
                    "/" +
                    name +
                    ": reads " +
                    missing.join(", ") +
                    " but neither it nor its prerequisites declare it",
            );
    }
    // A search field needs tokens and controls only, and they hold no rule of an editor, grid or helper.
    for (const name of ["tokens", "controls"]) {
        const text = entries.get(name) ?? "";
        const stray = text.match(
            /(?<!lily(-shared)?)\.(record-editor|data-grid|org-editor|markdown-editor|kanban-board|gantt-chart|calendar-view|filter)\b[\w-]*/,
        );
        if (stray)
            problems.push(
                slug +
                    "/" +
                    name +
                    ": holds a rule for " +
                    stray[0] +
                    ", which a search field must not pull in",
            );
    }
    // A host page's own <button> gets a smallest size (WCAG 2.5.8) and no look, except from foundations, which is
    // optional and sets page defaults: an application that loads the other entries beside its own styles keeps its buttons (tasks.md P93-T2).
    const FLOOR = /^(min-(block|inline)-size|min-(height|width))$/;
    const bare = (item) => {
        const own = item
            .trim()
            .replace(/^:(where|is)\(/, "")
            .replace(/:not\([^()]*\)/g, "");
        return /^button(?![\w-])/.test(own) && !/[.[]/.test(own);
    };
    const visit = (nodes, name) => {
        for (const node of nodes) {
            // Forced colours and higher contrast are the reader's own settings, so they reach every control.
            if (/\((forced-colors|prefers-contrast)/.test(node.prelude)) continue;
            if (node.children) visit(node.children, name);
            if (node.type !== "rule") continue;
            const { items, rebuild } = selectorItems(node.prelude);
            // A button inside a Lily hook (".card button") is the component's, not the page's own.
            if (/[.[]/.test(rebuild([])) || !items.some(bare)) continue;
            for (const [, property] of stripComments(node.body).matchAll(/(?:^|;)\s*([\w-]+)\s*:/g))
                if (!FLOOR.test(property))
                    problems.push(
                        slug +
                            "/" +
                            name +
                            ": sets " +
                            property +
                            " on a bare button: " +
                            node.prelude.slice(0, 60),
                    );
        }
    };
    for (const [name, text] of entries) if (name !== "foundations") visit(parseCss(text), name);
    return problems;
}

// The size table: one row per theme and entry, and one for the full theme. "gzip with prerequisites" adds the entry's own
// gzip size to each prerequisite's, as a browser fetching each file on its own transfers them (the Roadmaps measure).
export const SIZE_COLUMNS = ["theme", "entry", "bytes", "gzip bytes", "gzip with prerequisites"];
export function sizeRows(themes, slugs, gzipSize) {
    const rows = [];
    for (const { slug, css } of themes) {
        const { entries } = splitTheme(css, slugs, slug);
        const gz = new Map([...entries].map(([n, text]) => [n, gzipSize(text)]));
        const full = gzipSize(css);
        rows.push([slug, "full", byteLength(css), full, full]);
        for (const [name, text] of entries) {
            const withPrerequisites = prerequisites(name).reduce(
                (sum, n) => sum + (gz.get(n) ?? 0),
                gz.get(name),
            );
            rows.push([slug, name, byteLength(text), gz.get(name), withPrerequisites]);
        }
    }
    return rows;
}
const byteLength = (text) => new TextEncoder().encode(text).length;

// One application bundle offering both schemes of a pair (tasks.md P96-T65, the DHCW tracker's "Cost of adopting theme
// styles"): both schemes' tokens in one file, then one copy of each shared entry (check-theme-entries rule 7 keeps the
// two schemes' copies the same), each step compressed as one file. "gzip added" is what the step costs on top of the
// one before; "gzip as separate files" is the same entries fetched one file each, so the two columns show what bundling
// saves. entry-sizes.tsv measures each file alone.
export const COMBINED_COLUMNS = [
    "bundle",
    "bytes",
    "gzip bytes",
    "gzip added",
    "gzip as separate files",
];
export const COMBINED_STEPS = ["controls", "forms", "record-editor"];
export function combinedRows(first, second, gzipSize) {
    const steps = [
        ["tokens of both schemes", [first.get("tokens"), second.get("tokens")]],
        ...COMBINED_STEPS.map((name) => ["+ " + name, [first.get(name)]]),
    ];
    const parts = [];
    const rows = [];
    let before = 0;
    let separate = 0;
    for (const [name, texts] of steps) {
        parts.push(...texts);
        separate += texts.reduce((sum, text) => sum + gzipSize(text), 0);
        const bundle = parts.join("\n");
        const gz = gzipSize(bundle);
        rows.push([name, byteLength(bundle), gz, gz - before, separate]);
        before = gz;
    }
    return rows;
}

// What dist/entries.json publishes: the cascade layers and each entry with its prerequisites, in load order.
export function manifest() {
    return {
        layers: LAYERS,
        order: ENTRY_NAMES,
        entries: ENTRIES.map((e) => ({
            name: e.name,
            needs: prerequisites(e.name),
            about: e.about,
            path: "./{theme}/" + e.name + ".css",
        })),
    };
}
