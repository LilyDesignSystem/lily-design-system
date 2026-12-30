/**
 * Label packs: the strings a grid-like helper's `labels` object needs, in one file per locale.
 *
 * Lily ships no English defaults, so every app writes (and translates) the same hundred-odd strings. A pack is that
 * work done once: `labelsFor("data-grid", pack)` returns a ready `labels` object for `DataGrid`, with the function
 * labels built from templates. Pure and framework-neutral; the packs are the data files `locales/<locale>.json`.
 *
 * Templates use `{name}` placeholders. The names, and which argument each one reads, are in SPEC below:
 *   "header"          the argument, as text (an `Error` gives its message; an array is joined with ", ")
 *   "card=card.title" a property of an object argument, under another name; "a=o.a|b=o.b" feeds two placeholders from one argument
 *   "@direction"      selects among the pack value's keys by the argument: the value is an object
 *                     (`{"ascending": "...", "descending": "..."}`) instead of a string
 *   "format"          is shown upper-cased (`xlsx` -> `XLSX`)
 * Plurals (tasks.md P87-T13): on a message with no "@" select, the pack value may be an object of CLDR plural forms
 * (`{"one": "{count} card", "other": "{count} cards"}`, any of zero, one, two, few, many, other, and exact `=0`, `=1`, …).
 * The `count` argument (or the message's only numeric argument) chooses the form with `Intl.PluralRules` for the pack's
 * locale, so the helper still receives finished text and holds no plural logic. `other` is required; a plain string
 * (the plural-neutral "Cards: {count}") stays valid.
 * A string label is just a string. Labels that depend on how the locale writes dates (weekday names, period titles,
 * day names, column labels, the date-time-picker labels) are not in a pack: build them with `Intl` and pass them yourself.
 *
 * A pack's `common` section holds the labels several helpers share (export, copy, search); a helper's own section wins.
 * `reviewed` is false until a native speaker has checked the pack.
 */

export type LabelHelper = "data-grid" | "kanban-board" | "calendar" | "gantt-chart" | "filter";

export type LabelTemplate = string | { [select: string]: string };
export type LabelPack = {
    /** The locale tag, e.g. `ta-001`. */
    locale: string;
    /** Has a native speaker checked it? False for machine-drafted packs. */
    reviewed: boolean;
    /** Writing direction of the locale's script: `ltr` or `rtl`. Typed `string` so a pack imported from JSON (whose literals widen) type-checks under strict TypeScript. */
    direction?: string;
    /**
     * The locale's plural category of every whole number, for loaders with no plural rules of their own (tasks.md P87-T13):
     * 201 digits, each an index into `PLURAL_CATEGORIES`. See `pluralCategoryIn`. Written and held to CLDR by
     * `bin/check-label-packs`; a pack of your own may leave it out.
     */
    pluralCategories?: string;
    /** The language's name in itself (`Cymraeg`). */
    endonym?: string;
    /** The language's name in each other pack's language, keyed by locale (`en-001`: `Welsh`). Bhojpuri has none yet. */
    exonyms?: Record<string, string>;
    common?: Record<string, LabelTemplate | Record<string, string>>;
    "data-grid"?: Record<string, LabelTemplate | Record<string, string>>;
    "kanban-board"?: Record<string, LabelTemplate | Record<string, string>>;
    calendar?: Record<string, LabelTemplate | Record<string, string>>;
    "gantt-chart"?: Record<string, LabelTemplate | Record<string, string>>;
    filter?: Record<string, LabelTemplate | Record<string, string>>;
    /** The text-size-picker's seven size names (`largest` … `smallest`), plain strings. */
    "text-size"?: Record<string, string>;
    /** The date-time-now-input's three names (`date`, `time`, `now`), plain strings. */
    "date-time-now-input"?: Record<string, string>;
    /** The page-header pickers' names and messages (`theme`, `locale`, `share`, `copyLink`, …), plain strings. */
    pickers?: Record<string, string>;
    /** A sortable list's polite status after a move, with a one-based position. */
    sortable?: { moveAnnouncement?: string };
    /** The form components' words (`requiredText`, `errorPrefix`, `save`, `charactersLeft`, …), plain strings (2026-12-16). */
    forms?: Record<string, string>;
};

/** Per helper: function label -> the names of its arguments (see the header comment). A key not listed here is a plain string. */
export const SPEC: Record<LabelHelper, Record<string, string[]>> = {
    "data-grid": {
        columnVisibilityOption: ["header"],
        resizeHandle: ["header"],
        selectRow: ["rowLabel"],
        pageStatus: ["page", "pageCount", "#rowCount"],
        pageAnnouncement: ["page", "#pageCount"],
        sortAnnouncement: ["header", "@direction"],
        hiddenSort: ["header", "@direction"],
        filterAnnouncement: ["#matches", "total"],
        selectionAnnouncement: ["count"],
        columnMoveAnnouncement: ["header", "position", "count"],
        columnMoveBlocked: ["header"],
        editCell: ["header", "rowLabel"],
        cellEditor: ["header"],
        editAnnouncement: ["header", "value"],
        exportAnnouncement: ["format", "count", "filename"],
        copyAnnouncement: ["count"],
        invalidValue: ["header", "type"],
        opensInNewTab: ["text"],
        radioGroup: ["header", "rowLabel"],
        timeZone: ["header"],
        exportUtcHeader: ["header"],
        morePeople: ["count"],
        removeFile: ["name"],
        fileInput: ["header", "rowLabel"],
        formulaEditor: ["header"],
        rollupDescription: ["header"],
        editCancelAnnouncement: ["header"],
        undoAnnouncement: ["header", "text"],
        redoAnnouncement: ["header", "text"],
        editError: ["header", "message"],
        savingEdit: ["header"],
        saveFailed: ["header"],
    },
    "kanban-board": {
        cardCount: ["count"],
        overLimit: ["#count", "limit"],
        titleEditor: ["title"],
        titleEditAnnouncement: ["previous", "title"],
        moveButton: ["card=card.title"],
        moveAnnouncement: ["card", "column"],
        moveBlocked: ["card", "column"],
        reorderAnnouncement: ["card", "position", "total"],
        collapseColumn: ["column=column.title", "@collapsed"],
        addCard: ["column=column.title"],
        emptyColumn: ["column=column.title"],
        movePending: ["card", "column"],
        moveFailed: ["card", "column", "error"],
        searchAnnouncement: ["#matches", "total"],
        collapseLane: ["lane=lane.title", "@collapsed"],
        laneCount: ["lane=lane.title", "count"],
        moveManyAnnouncement: ["count", "column"],
        undoAnnouncement: ["card", "column"],
        undoManyAnnouncement: ["count"],
        columnMoveAnnouncement: ["column", "position", "count"],
        exportAnnouncement: ["format", "count", "filename"],
        copyAnnouncement: ["count"],
        editAnnouncement: ["card", "field", "text"],
        editInvalid: ["card", "field"],
        editRefused: ["card", "field", "message"],
        savingEdit: ["card", "field"],
        saveFailed: ["card", "field"],
        savingTitle: ["title"],
        saveTitleFailed: ["title"],
        fieldUndoAnnouncement: ["card", "field", "text"],
        fieldRedoAnnouncement: ["card", "field", "text"],
    },
    calendar: {
        previous: ["@view"],
        next: ["@view"],
        weekNumber: ["week"],
        rangeLimit: ["@limit", "date"],
        eventMoveAnnouncement: ["event=calendarEvent.title", "date"],
        exportAnnouncement: ["format", "count", "filename"],
        copyAnnouncement: ["count"],
        editAnnouncement: ["event", "field", "text"],
        editInvalid: ["event", "field"],
        editRefused: ["event", "field", "message"],
        savingEdit: ["event", "field"],
        saveFailed: ["event", "field"],
        undoAnnouncement: ["event", "field", "text"],
        redoAnnouncement: ["event", "field", "text"],
        searchAnnouncement: ["#matches", "total"],
    },
    "gantt-chart": {
        editButton: ["task=task.label"],
        dependencySummary: ["tasks"],
        dateAnnouncement: ["task", "start", "end"],
        dependencyDetail: ["predecessor", "@type", "lag"],
        baselineSummary: [
            "task",
            "baselineStart=baseline.start|baselineEnd=baseline.end",
            "variance",
        ],
        collapseButton: ["task=task.label", "@collapsed"],
        zoomAnnouncement: ["@timeUnit"],
        exportAnnouncement: ["format", "count", "filename"],
        copyAnnouncement: ["count"],
        editAnnouncement: ["task", "field", "text"],
        editInvalid: ["task", "field"],
        editRefused: ["task", "field", "message"],
        savingEdit: ["task", "field"],
        saveFailed: ["task", "field"],
        undoAnnouncement: ["task", "field", "text"],
        redoAnnouncement: ["task", "field", "text"],
        searchAnnouncement: ["#matches", "total"],
    },
    filter: {
        rule: ["n"],
        group: ["depth"],
        removeRule: ["n"],
        removeGroup: ["depth"],
        ruleAdded: ["n"],
        ruleRemoved: ["n"],
        groupAdded: ["depth"],
        groupRemoved: ["depth"],
        summary: ["count"],
    },
};

/** Which shared (`common`) labels each helper takes; the filter takes none. */
const COMMON_FOR: Record<LabelHelper, string[]> = {
    "data-grid": [
        "search",
        "export",
        "exportCsv",
        "exportTsv",
        "exportExcel",
        "exportAnnouncement",
        "copy",
        "copyAnnouncement",
        "copyFailed",
    ],
    "kanban-board": [
        "search",
        "searchAnnouncement",
        "export",
        "exportCsv",
        "exportTsv",
        "exportExcel",
        "exportAnnouncement",
        "copy",
        "copyAnnouncement",
        "copyFailed",
    ],
    calendar: [
        "search",
        "searchAnnouncement",
        "export",
        "exportCsv",
        "exportTsv",
        "exportExcel",
        "exportAnnouncement",
        "copy",
        "copyAnnouncement",
        "copyFailed",
    ],
    "gantt-chart": [
        "search",
        "searchAnnouncement",
        "export",
        "exportCsv",
        "exportTsv",
        "exportExcel",
        "exportAnnouncement",
        "copy",
        "copyAnnouncement",
        "copyFailed",
    ],
    filter: [],
};

/** The pack keys that are objects of plain strings handed over as they are (export headers). */
const OBJECT_LABELS = new Set(["exportHeaders"]);

/**
 * The parameters that are counts, positions or totals: a number given for one is written in the pack's locale
 * (`Intl.NumberFormat`: "1,234", "1 234", Arabic-Indic digits). Any other number, such as a cell's value or a year,
 * is written as it is (the Roadmaps audit, 2026-12-16).
 */
// Not `n` and `depth`: the filter builder's "Condition 1" and "Group, level 2" are names the Nunjucks macro renders on the
// server with the digits as written, and the client's names must match them.
const COUNT_PARAMS = new Set([
    "page",
    "pageCount",
    "rowCount",
    "matches",
    "total",
    "count",
    "position",
    "limit",
]);

/** A parameter spec's placeholder name: "#count" -> "count", "card=card.title" -> "card". */
const paramName = (param: string): string => param.replace(/^#/, "").split("=")[0];

/**
 * The placeholders a message's template (each plural or select branch, or the string) uses that its parameters do not
 * supply. An empty list means every one will be filled; checked per branch, so a translator's "few" form cannot name a
 * placeholder the English lacks (the Roadmaps audit, 2026-12-16).
 */
export function unknownPlaceholders(params: string[], template: LabelTemplate): string[] {
    const known = new Set(
        params
            .flatMap((spec) => spec.split("|"))
            .filter((p) => !p.startsWith("@"))
            .map(paramName),
    );
    const branches = typeof template === "string" ? [template] : Object.values(template);
    const unknown = branches.flatMap((branch) =>
        [...String(branch).matchAll(/\{(\w+)\}/g)]
            .map((m) => m[1])
            .filter((name) => !known.has(name)),
    );
    return [...new Set(unknown)];
}

// Every placeholder value goes through here, so whatever the app passes (an `Error`, a list, a number, nothing) becomes safe text.
function text(value: unknown): string {
    if (value instanceof Error) return value.message;
    if (Array.isArray(value)) return value.map(text).join(", ");
    return value === null || value === undefined ? "" : String(value);
}

// Follow a property path, giving `undefined` (never a throw) when a step is missing.
function read(arg: unknown, path: string[]): unknown {
    let value = arg;
    for (const key of path) value = (value as Record<string, unknown> | null | undefined)?.[key];
    return value;
}

/** Fill `{name}` placeholders from a name -> text map; an unknown placeholder is left as written, so a typo in a pack shows up on screen. */
export function fillTemplate(template: string, values: Record<string, string>): string {
    return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
        name in values ? values[name] : whole,
    );
}

/** The CLDR plural categories a plural form may be keyed by, besides an exact `=N`. */
export const PLURAL_CATEGORIES = ["zero", "one", "two", "few", "many", "other"] as const;

/** Is this pack value an object of plural forms (every key a CLDR category or `=N`, with `other`)? */
export function isPluralForms(value: unknown): value is Record<string, string> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const keys = Object.keys(value);
    return (
        keys.includes("other") &&
        keys.every((k) => (PLURAL_CATEGORIES as readonly string[]).includes(k) || /^=\d+$/.test(k))
    );
}

/** Choose a plural form: an exact `=N` first, then the locale's CLDR category, then `other`. */
export function choosePlural(
    forms: Record<string, string>,
    count: number,
    rules: Pick<Intl.PluralRules, "select">,
): string {
    return forms[`=${count}`] ?? forms[rules.select(count)] ?? forms.other;
}

/**
 * A whole number's plural category from a pack's `pluralCategories`: the digit at the number itself up to 199, at 100 plus
 * its last two digits from 200, and the last digit for a multiple of a million. Exact for every pack's language except
 * Cornish from 1,000 up. Anything but a whole number, or a table that is not 201 digits, gives `other`.
 */
export function pluralCategoryIn(table: string | undefined, count: number): string {
    if (!table || table.length !== 201 || !Number.isInteger(count) || count < 0) return "other";
    const at =
        count > 0 && count % 1_000_000 === 0 ? 200 : count < 200 ? count : 100 + (count % 100);
    return PLURAL_CATEGORIES[Number(table[at])] ?? "other";
}

/** A locale's `pluralCategories` from `Intl`, or undefined where `Intl` has no plural rules for it (Scots, Wu Chinese). */
export function pluralCategoriesOf(locale: string): string | undefined {
    if (Intl.PluralRules.supportedLocalesOf(locale).length === 0) return undefined;
    const rules = pluralRulesFor(locale);
    return Array.from({ length: 201 }, (_, i) =>
        (PLURAL_CATEGORIES as readonly string[]).indexOf(rules.select(i === 200 ? 1_000_000 : i)),
    ).join("");
}

// One NumberFormat and one PluralRules per locale, shared by every label built from any pack: a search announcement runs on
// every keystroke, and building a formatter per call allocated one each time (the Roadmaps tracker, 2026-12-16).
const numberFormats = new Map<string, Intl.NumberFormat>();
const pluralRules = new Map<string, Intl.PluralRules>();
function numberFormat(locale: string): Intl.NumberFormat {
    let format = numberFormats.get(locale);
    if (!format) numberFormats.set(locale, (format = new Intl.NumberFormat(locale)));
    return format;
}
function pluralRulesFor(locale: string): Intl.PluralRules {
    let rules = pluralRules.get(locale);
    if (!rules) pluralRules.set(locale, (rules = new Intl.PluralRules(locale)));
    return rules;
}

function build(
    template: LabelTemplate,
    params: string[],
    locale: string,
    table?: string,
    formatNumber?: (value: number) => string,
): (...args: unknown[]) => string {
    // A plural message (no "@" select, an object of CLDR forms) is chosen by the argument its spec marks with "#"
    // ("#matches"), else its `count` argument, else its only numeric one. Marking it matters where a message has several
    // numbers ("{matches} of {total}"): with no mark the form fell back to `other` (the Roadmaps audit, 2026-12-16).
    const plural =
        !params.some((p) => p.split("|").some((q) => q.startsWith("@"))) && isPluralForms(template);
    // Where `Intl` has no rules for the locale it would use those of the machine's own language, so the pack's table is read.
    const rules = !plural
        ? undefined
        : Intl.PluralRules.supportedLocalesOf(locale).length > 0
          ? pluralRulesFor(locale)
          : { select: (n: number) => pluralCategoryIn(table, n) as Intl.LDMLPluralRule };
    // Every pack names its locale, so the numbers are written in it, unless the app writes them itself. Either way the
    // plural form is chosen from the number, before it is written.
    const write = formatNumber ?? ((value: number) => numberFormat(locale).format(value));
    // Each plural form is compiled once, the first time it is chosen.
    const compiled = new Map<string, (...args: unknown[]) => string>();
    const marked = params.findIndex((p) => p.startsWith("#"));
    return (...args: unknown[]) => {
        if (plural && rules) {
            const at = marked >= 0 ? marked : params.indexOf("count");
            const numeric = args.filter((a) => typeof a === "number");
            const n =
                at >= 0 && typeof args[at] === "number"
                    ? (args[at] as number)
                    : numeric.length === 1
                      ? (numeric[0] as number)
                      : NaN;
            const forms = template as Record<string, string>;
            const chosenForm = Number.isFinite(n) ? choosePlural(forms, n, rules) : forms.other;
            let form = compiled.get(chosenForm);
            if (!form)
                compiled.set(
                    chosenForm,
                    (form = build(chosenForm, params, locale, table, formatNumber)),
                );
            return form(...args);
        }
        const values: Record<string, string> = {};
        let chosen: string | undefined = typeof template === "string" ? template : undefined;
        params.forEach((spec, i) => {
            const arg = args[i];
            // One argument may feed several placeholders: "a=obj.a|b=obj.b".
            for (const param of spec.split("|")) {
                if (param.startsWith("@")) {
                    // A select (`@direction`): the argument chooses among the value's keys, with `other` as the fallback. It adds no placeholder.
                    const key = text(arg);
                    if (typeof template !== "string") chosen = template[key] ?? template.other;
                    continue;
                }
                const [name, path] = param.includes("=")
                    ? param.replace(/^#/, "").split("=")
                    : [paramName(param), paramName(param)];
                // `card=card.title` reads `.title` of the argument; the first path segment is the parameter's own name.
                let value = param.includes("=") ? read(arg, path.split(".").slice(1)) : arg;
                // An object without the named property (a calendar event with no `title`) is shown by its id, as the helpers do.
                if (param.includes("=") && (value === undefined || value === null || value === ""))
                    value = read(arg, ["id"]);
                // The export format is shown upper-cased (`xlsx` -> `XLSX`); every other value as it is.
                values[name] =
                    name === "format"
                        ? text(value).toUpperCase()
                        : typeof value === "number" && COUNT_PARAMS.has(name)
                          ? write(value)
                          : text(value);
            }
        });
        // A select with no matching key and no `other` yields an empty string rather than a half-filled template.
        return fillTemplate(chosen ?? "", values);
    };
}

/**
 * The `labels` object for one helper from a pack: plain strings as they are, function labels built from their templates.
 * Keys the pack lacks are left out, so the helper leaves that control unnamed (and says so in development) rather than
 * showing text from another language.
 *
 * A plural form need not name every number: "No matches" may leave out `{count}`, and `unknownPlaceholders` only rejects
 * a placeholder the parameters do not supply. `formatNumber`, when given, writes the counts, positions and totals instead
 * of the pack locale's `Intl.NumberFormat` (the Roadmaps tracker, 2026-12-18); the form is chosen from the number first.
 * Identifiers, dates and other values are written as the app passes them.
 */
export function labelsFor(
    helper: LabelHelper,
    pack: LabelPack,
    options: { formatNumber?: (value: number) => string } = {},
): Record<string, unknown> {
    const merged = mergedLabels(helper, pack);
    const spec = SPEC[helper];
    // Three kinds of key become labels: a function label named in SPEC (built from its template), a plain string, and the object labels
    // above. Anything else in a pack section is ignored.
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(merged)) {
        if (key === "operators") {
            // The filter's operator names, by operator id; `operatorName(operator, field)` looks one up.
            const names = value as Record<string, string>;
            out.operatorName = (operator: string) => names[operator] ?? "";
        } else if (OBJECT_LABELS.has(key)) out[key] = value;
        else if (key in spec)
            out[key] = build(
                value as LabelTemplate,
                spec[key],
                pack.locale,
                pack.pluralCategories,
                options.formatNumber,
            );
        else if (typeof value === "string") out[key] = value;
    }
    return out;
}

/** The pack's raw label data for one helper: its own section over the shared labels that helper takes. Strings, select objects and groups, unbuilt. */
export function mergedLabels(
    helper: LabelHelper,
    pack: LabelPack,
): Record<string, LabelTemplate | Record<string, string>> {
    // Spread order is the precedence: the helper's own section comes last, so it wins over a shared label of the same name.
    return {
        ...Object.fromEntries(
            Object.entries(pack.common ?? {}).filter(([key]) => COMMON_FOR[helper].includes(key)),
        ),
        ...(pack[helper] ?? {}),
    };
}

/** Every label key a helper's pack should hold (plain strings and templated functions), for coverage checks. */
export function packKeys(helper: LabelHelper, pack: LabelPack): string[] {
    // The same merge as `mergedLabels`, keys only.
    return Object.keys({
        ...Object.fromEntries(
            Object.entries(pack.common ?? {}).filter(([key]) => COMMON_FOR[helper].includes(key)),
        ),
        ...(pack[helper] ?? {}),
    });
}

/**
 * Keys the English pack has that the other packs may still lack, until someone drafts them (`section.key`). A pack
 * that has one must fill it like any other key; a key every pack has is taken off this list (`bin/check-label-packs`
 * fails while it stays). The three user-chosen text sizes below `smallest` (tasks.md P96-T40) wait for drafts in the
 * other 63 languages, so `textSizeLabels` omits them there and the app passes its own `sizeLabels` for them.
 */
export const AWAITING_DRAFTS: readonly string[] = [
    "text-size.tiny",
    "text-size.tinier",
    "text-size.tiniest",
];

/**
 * The text-size-picker's `sizeLabels` for a pack: `{ largest: "el más grande", …, smallest: "el más pequeño" }`.
 * A size the pack lacks is omitted, so the picker shows its own default label for it, never another language's.
 */
export function textSizeLabels(pack: LabelPack): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [size, label] of Object.entries(pack["text-size"] ?? {}))
        if (typeof label === "string" && label !== "") out[size] = label;
    return out;
}

/** The app announces one completed move in a status region. Position starts at one. */
export function sortableMessages(pack: LabelPack): {
    moveAnnouncement?: (item: string, position: number, count: number) => string;
} {
    const template = pack.sortable?.moveAnnouncement;
    if (typeof template !== "string" || !template.trim()) return {};
    return { moveAnnouncement: build(template, ["item", "position", "count"], pack.locale) };
}

/** The date-time-now-input's label props, as every catalog names them. */
export type DateTimeNowInputLabels = { dateLabel?: string; timeLabel?: string; nowLabel?: string };

/**
 * The date-time-now-input's `dateLabel`, `timeLabel` and `nowLabel` for a pack, ready to spread onto the component:
 * `{ dateLabel: "Fecha", timeLabel: "Hora", nowLabel: "Ahora" }`. A name the pack lacks is omitted, so that control
 * stays unnamed rather than showing another language's text.
 */
export function dateTimeNowInputLabels(pack: LabelPack): DateTimeNowInputLabels {
    const section = pack["date-time-now-input"] ?? {};
    const out: DateTimeNowInputLabels = {};
    for (const [key, prop] of [
        ["date", "dateLabel"],
        ["time", "timeLabel"],
        ["now", "nowLabel"],
    ] as const) {
        const label = section[key];
        if (typeof label === "string" && label !== "") out[prop] = label;
    }
    return out;
}

/** The names of the page-header pickers and their messages, as a pack holds them. */
export const PICKER_LABEL_KEYS = [
    "link",
    "search",
    "searchInput",
    "searchSubmit",
    "theme",
    "locale",
    "timeZone",
    "textSize",
    "motion",
    "share",
    "menu",
    "settings",
    "copyLink",
    "linkCopied",
    "copyFailed",
    "followDevice",
] as const;
export type PickerLabelKey = (typeof PICKER_LABEL_KEYS)[number];
export type PickerLabels = Partial<Record<PickerLabelKey, string>>;

/**
 * Every picker label a pack holds, by key: `{ link: "Places", theme: "Themes", locale: "Locales", textSize: "Text Sizes", … }`.
 * A key the pack lacks, or leaves empty, is omitted, so that control stays unnamed rather than showing another language's text.
 * The components ship no default of their own: this is the opt-in way to get one.
 */
export function pickerLabels(pack: LabelPack): PickerLabels {
    const section = pack.pickers ?? {};
    const out: PickerLabels = {};
    for (const key of PICKER_LABEL_KEYS) {
        const label = section[key];
        if (typeof label === "string" && label !== "") out[key] = label;
    }
    return out;
}

/** The `labels` the `picker-bar` takes (its link, search, theme, locale, time zone, text size and share names). */
export function pickerBarLabels(pack: LabelPack): PickerLabels {
    const all = pickerLabels(pack);
    const out: PickerLabels = {};
    for (const key of [
        "link",
        "search",
        "searchInput",
        "searchSubmit",
        "theme",
        "locale",
        "timeZone",
        "textSize",
        "share",
    ] as const)
        if (key in all) out[key] = all[key];
    return out;
}

/** The share picker's three messages, under the prop names every catalog gives them. */
export type ShareLabels = { copyLabel?: string; copiedLabel?: string; copyFailedLabel?: string };

/** The share picker's `copyLabel`, `copiedLabel` and `copyFailedLabel` for a pack; a message the pack lacks is omitted. */
export function shareLabels(pack: LabelPack): ShareLabels {
    const all = pickerLabels(pack);
    const out: ShareLabels = {};
    if (all.copyLink) out.copyLabel = all.copyLink;
    if (all.linkCopied) out.copiedLabel = all.linkCopied;
    if (all.copyFailed) out.copyFailedLabel = all.copyFailed;
    return out;
}

/** A pack's `forms` section, its non-empty strings only: a key the pack lacks is left out, never filled from another language. */
function formWords(pack: LabelPack): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(pack.forms ?? {}))
        if (typeof value === "string" && value !== "") out[key] = value;
    return out;
}

/** `Field`'s words from a pack: `requiredText` ("(required)"), `optionalText` and `errorPrefix` ("Error:"). Spread them: `<Field {...fieldMessages(pack)}>`. */
export function fieldMessages(pack: LabelPack): {
    requiredText?: string;
    optionalText?: string;
    errorPrefix?: string;
} {
    const words = formWords(pack);
    const out: { requiredText?: string; optionalText?: string; errorPrefix?: string } = {};
    if (words.requiredText) out.requiredText = words.requiredText;
    if (words.optionalText) out.optionalText = words.optionalText;
    if (words.errorPrefix) out.errorPrefix = words.errorPrefix;
    return out;
}

/** `RecordEditor`'s words from a pack: `confirmLabel` (Save), `cancelLabel` and `errorPrefix`. */
export function recordEditorMessages(pack: LabelPack): {
    confirmLabel?: string;
    cancelLabel?: string;
    errorPrefix?: string;
} {
    const words = formWords(pack);
    const out: { confirmLabel?: string; cancelLabel?: string; errorPrefix?: string } = {};
    if (words.save) out.confirmLabel = words.save;
    if (words.cancel) out.cancelLabel = words.cancel;
    if (words.errorPrefix) out.errorPrefix = words.errorPrefix;
    return out;
}

/** `RecordEditorDialog`'s close button name from a pack (Close). */
export function recordEditorDialogMessages(pack: LabelPack): { closeLabel?: string } {
    const words = formWords(pack);
    return words.close ? { closeLabel: words.close } : {};
}

/**
 * `CharacterCounter`'s `format` from a pack: "Characters left: 12", "Characters over the limit: 3" or, with no limit,
 * "Characters: 40", the number written in the pack's locale. The number follows a colon, so no language needs plural
 * forms. Empty when the pack lacks any of the three.
 */
export function characterCounterMessages(pack: LabelPack): {
    format?: (measure: {
        count: number;
        max?: number;
        remaining?: number;
        over: boolean;
    }) => string;
} {
    const words = formWords(pack);
    const { charactersLeft, charactersOver, charactersUsed } = words;
    if (!charactersLeft || !charactersOver || !charactersUsed) return {};
    const numbers = numberFormat(pack.locale);
    return {
        format: ({ count, max, remaining, over }) =>
            max === undefined || remaining === undefined
                ? fillTemplate(charactersUsed, { count: numbers.format(count) })
                : over
                  ? fillTemplate(charactersOver, { count: numbers.format(count - max) })
                  : fillTemplate(charactersLeft, { count: numbers.format(remaining) }),
    };
}

/** `DateField`'s part names from a pack: `dayLabel` ("Day"), `monthLabel` and `yearLabel`. Its `label` and `order` stay the app's. */
export function dateFieldMessages(pack: LabelPack): {
    dayLabel?: string;
    monthLabel?: string;
    yearLabel?: string;
} {
    const words = formWords(pack);
    const out: { dayLabel?: string; monthLabel?: string; yearLabel?: string } = {};
    if (words.day) out.dayLabel = words.day;
    if (words.month) out.monthLabel = words.month;
    if (words.year) out.yearLabel = words.year;
    return out;
}

/** A count after its words, "Results: 12", the number written in the pack's locale. */
function countAfter(pack: LabelPack, template: string): (count: number) => string {
    const numbers = numberFormat(pack.locale);
    return (count) => fillTemplate(template, { count: numbers.format(count) });
}

/** `Combobox`'s search status from a pack: `resultsLabel` ("Results: 12") and `noResultsLabel` ("No results"). */
export function comboboxMessages(pack: LabelPack): {
    resultsLabel?: (count: number) => string;
    noResultsLabel?: string;
} {
    const words = formWords(pack);
    const out: { resultsLabel?: (count: number) => string; noResultsLabel?: string } = {};
    if (words.results) out.resultsLabel = countAfter(pack, words.results);
    if (words.noResults) out.noResultsLabel = words.noResults;
    return out;
}

/** `FileUpload`'s status from a pack: `selectedLabel` ("Files selected: 3"). Its button's `label` stays the app's. */
export function fileUploadMessages(pack: LabelPack): {
    selectedLabel?: (count: number) => string;
} {
    const words = formWords(pack);
    return words.filesSelected ? { selectedLabel: countAfter(pack, words.filesSelected) } : {};
}

/** `PasswordInputOrTextInputDiv`'s toggle name from a pack: `toggleLabel` ("Show password"); the button's pressed state says the rest. */
export function passwordToggleMessages(pack: LabelPack): { toggleLabel?: string } {
    const words = formWords(pack);
    return words.showPassword ? { toggleLabel: words.showPassword } : {};
}

/** `ErrorSummary`'s heading from a pack: `title` ("There is a problem"). Spread it: `<ErrorSummary {...errorSummaryMessages(pack)}>`. */
export function errorSummaryMessages(pack: LabelPack): { title?: string } {
    const words = formWords(pack);
    return words.errorSummaryTitle ? { title: words.errorSummaryTitle } : {};
}

/**
 * The words of a session-timeout warning from a pack: `label` ("You are about to be signed out"), `message`, and the text of
 * the two buttons, `staySignedInLabel` and `signOutLabel`. `TimeoutDialog`'s content is the app's own, so pass `label` to
 * the component and put the rest inside it; the countdown and what the buttons do are the app's.
 */
export function timeoutDialogMessages(pack: LabelPack): {
    label?: string;
    message?: string;
    staySignedInLabel?: string;
    signOutLabel?: string;
} {
    const words = formWords(pack);
    return {
        ...(words.timeoutTitle && { label: words.timeoutTitle }),
        ...(words.timeoutMessage && { message: words.timeoutMessage }),
        ...(words.staySignedIn && { staySignedInLabel: words.staySignedIn }),
        ...(words.signOut && { signOutLabel: words.signOut }),
    };
}

/**
 * Pagination's words from a pack, the data grid's own: `label` for `PaginationNav` ("Pages"), and `previous` and
 * `next` for the text of its links.
 */
export function paginationMessages(pack: LabelPack): {
    label?: string;
    previous?: string;
    next?: string;
} {
    const grid = pack["data-grid"] ?? {};
    const out: { label?: string; previous?: string; next?: string } = {};
    for (const [key, name] of [
        ["pagination", "label"],
        ["previousPage", "previous"],
        ["nextPage", "next"],
    ] as const) {
        const text = grid[key];
        if (typeof text === "string" && text !== "") out[name] = text;
    }
    return out;
}
