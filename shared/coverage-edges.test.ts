// @vitest-environment jsdom
import { describe, expect, test, vi } from "vitest";

import { calendarMonthLength } from "./calendar-system";
import { isInvalidForType, resolveColumn, zonedMinutes, type TypedColumn } from "./cell-types";
import { hexToCmyk, hexToHsb, hexToHsl, rgbToHsl } from "./colors";
import { attachCombobox } from "./combobox-keys";
import { attachCommand } from "./command-keys";
import { criticalPath } from "./critical-path";
import { copyToClipboard } from "./export-data";
import {
    addNode,
    changeField,
    changeOperator,
    createRule,
    formatFilter,
    ruleIssue,
    toOData,
    toPredicate,
    toSql,
    type FilterField,
    type FilterGroup,
} from "./filter-model";
import { intlDateTimePickerLabels } from "./intl-labels";
import { requiredLabels } from "./label-coverage";
import { labelsFor, textSizeLabels, type LabelPack } from "./label-pack";
import { initialListboxState, listboxKeydown } from "./listbox-machine";
import { toggleLines, toggleWrap } from "./markdown-format";
import { attachMenu, menuKeydown, treeItemKey, typeaheadTarget } from "./menu-keys";
import {
    validateBelgiqueRegistreNational,
    validateBulgariaEdinenGrazhdanskiNomer,
    validateEestiIsikukood,
    validateHrvatskaOsobniIdentifikacijskiBroj,
    validateIslandKennitala,
    validateItaliaCodiceFiscale,
    validateNihonKojinBango,
    validateNorgeFodselsnummer,
    validateRodneCislo,
    validateRomaniaCodNumericPersonal,
    validateSlovenijaEmso,
} from "./national-identifiers";
import {
    addProperty,
    applyTool,
    cycleCheckbox,
    cyclePriority,
    cycleTodo,
    toggleHeading,
    type ToolId,
} from "./org-format";
import { setupOverflowNavigation } from "./overflow-navigation";
import { sortThemes } from "./theme-choice";
import { evaluateEdit, exportFieldCell, fieldText, resolveFields } from "./typed-fields";
import { WHEEL_SCROLL_SETTLE_MS, watchWheelScroll } from "./wheel-picker";
import {
    attachGrid,
    attachMentions,
    attachRadioGroup,
    attachSplitter,
    attachToolbar,
    attachTreePopup,
} from "./widget-keys";
import { zoneNamesFrom } from "./zone-names";
import { isDaylightTime, orderedZones, zoneInfo } from "./zones";

describe("cell-types edge branches", () => {
    test("isInvalidForType handles missing options on select/radio", () => {
        expect(isInvalidForType({ id: "s", type: "select" }, "a")).toBe(true);
        expect(isInvalidForType({ id: "r", type: "radio" }, "a")).toBe(true);
    });

    test("resolveColumn exercises accessors, locales, missing options, and explicit overrides", () => {
        const textNoLocale = resolveColumn({ id: "t", type: "text" });
        expect(textNoLocale.compare).toBeUndefined();

        const linkCol = resolveColumn({
            id: "url",
            type: "link",
            locale: "en",
            accessor: (row) => row.customLink,
        });
        expect(linkCol.filterText?.({ href: "https://a.example" })).toBe("https://a.example");
        expect(linkCol.compare?.("https://a.example", "https://b.example")).toBeLessThan(0);
        expect(
            linkCol.exportValue?.({ customLink: { href: "https://a.example", label: "A" } }),
        ).toBe("A");
        expect(
            linkCol.parse?.("https://b.example", {
                customLink: { href: "https://a.example", label: "A" },
            }),
        ).toEqual({ href: "https://b.example", label: "A" });

        const dateCol = resolveColumn({
            id: "d",
            type: "date",
            accessor: (row) => row.when,
        });
        expect(dateCol.exportValue?.({ when: "2026-05-01" })).toBeInstanceOf(Date);

        const tzCol = resolveColumn({
            id: "tz",
            type: "time-zone",
            locale: "en-GB",
            accessor: (row) => row.slot,
        });
        expect(tzCol.format?.({ time: "09:30:15", timeZone: "UTC" })).toContain("UTC");
        expect(
            tzCol.compare?.({ time: "09:00", timeZone: "UTC" }, { time: "bad", timeZone: "UTC" }),
        ).toBeGreaterThan(0);
        expect(tzCol.exportValue?.({ slot: { time: "09:30", timeZone: "UTC" } })).toBe("09:30 UTC");

        // Exercise zoneLabel fallback when timeZoneName part is missing
        const origDTF = Intl.DateTimeFormat;
        vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
        ) {
            const inst = new origDTF(...args);
            const origFtp = inst.formatToParts.bind(inst);
            inst.formatToParts = (d) => origFtp(d).filter((p) => p.type !== "timeZoneName");
            return inst;
        } as unknown as typeof Intl.DateTimeFormat);
        try {
            expect(tzCol.format?.({ time: "09:30:15", timeZone: "UTC" })).toContain("UTC");
        } finally {
            vi.restoreAllMocks();
        }

        const personCol = resolveColumn({
            id: "who",
            type: "person",
            accessor: (row) => row.owner,
        });
        expect(personCol.filterText?.({ id: "1", name: "Ada" })).toBe("Ada");
        expect(personCol.exportValue?.({ owner: { id: "1", name: "Ada" } })).toBe("Ada");

        const fileCol = resolveColumn({
            id: "files",
            type: "file",
            accessor: (row) => row.docs,
        });
        expect(fileCol.compare?.([], [])).toBe(0);
        expect(fileCol.compare?.([{ id: "1", name: "a.pdf" }], [])).toBeGreaterThan(0);
        expect(fileCol.exportValue?.({ docs: [{ id: "1", name: "a.pdf" }] })).toBe("a.pdf");

        const selectNoOpts = resolveColumn({
            id: "sel",
            type: "select",
            accessor: (row) => row.choice,
        });
        expect(selectNoOpts.format?.("x")).toBe("x");
        expect(selectNoOpts.compare?.("b", "a")).toBe(1);
        expect(selectNoOpts.exportValue?.({ choice: "x" })).toBe("x");

        const selectLocale = resolveColumn({
            id: "sel2",
            type: "select",
            locale: "en",
            options: [
                { id: "a", label: "Alpha" },
                { id: "b", label: "Beta" },
            ],
        });
        expect(selectLocale.compare?.("a", "b")).toBeLessThan(0);

        const rollupDefault = resolveColumn({
            id: "r1",
            type: "rollup",
            resultType: "text",
            reduce: (vals) => vals[0] ?? null,
        });
        expect(rollupDefault.format?.(null)).toBe("");
        expect(rollupDefault.format?.("ok")).toBe("ok");
        expect(rollupDefault.exportValue?.({ r1: [] })).toBeNull();

        const rollupCustom = resolveColumn({
            id: "r2",
            type: "rollup",
            format: () => "custom",
            exportValue: () => "exported",
        });
        expect(rollupCustom.format?.(1)).toBe("custom");
        expect(rollupCustom.exportValue?.({ r2: [1] })).toBe("exported");

        const formulaCustom = resolveColumn({
            id: "f1",
            type: "formula",
            format: () => "fmt",
            exportValue: () => "exp",
            filterText: () => "flt",
            evaluate: () => ({ value: 42 }),
        } as TypedColumn);
        expect(formulaCustom.format?.(42, { f1: "=42" })).toBe("fmt");
        expect(formulaCustom.exportValue?.({ f1: "=42" })).toBe("exp");
        expect(formulaCustom.filterText?.(42, { f1: "=42" })).toBe("flt");
    });
});

describe("national-identifiers edge branches", () => {
    test("Belgium bis numbers (month 20-32 and 40-52) and invalid month", () => {
        const base1 = 852501001;
        const c1 = String(97 - (base1 % 97)).padStart(2, "0");
        expect(validateBelgiqueRegistreNational(`${base1}${c1}`).valid).toBe(true);
        const base2 = 854501001;
        const c2 = String(97 - (base2 % 97)).padStart(2, "0");
        expect(validateBelgiqueRegistreNational(`${base2}${c2}`).valid).toBe(true);
        expect(validateBelgiqueRegistreNational("85350100100").reason).toBe("date");
    });

    test("Bulgaria 1800s (+20) and 2000s (+40) months", () => {
        const makeEgn = (first9: string) => {
            const w = [2, 4, 8, 5, 10, 9, 7, 3, 6];
            const sum = [...first9].reduce((t, c, i) => t + Number(c) * w[i], 0);
            return first9 + String((sum % 11) % 10);
        };
        expect(validateBulgariaEdinenGrazhdanskiNomer(makeEgn("902501001")).valid).toBe(true);
        expect(validateBulgariaEdinenGrazhdanskiNomer(makeEgn("054501001")).valid).toBe(true);
    });

    test("Norway serial >= 900 && yy >= 40, century === 0, and k2 === 0", () => {
        const makeNo = (ddmmyy: string, serial: number): string | null => {
            const first9 = ddmmyy + String(serial).padStart(3, "0");
            const d = [...first9].map(Number);
            const w1 = [3, 7, 6, 1, 8, 9, 4, 5, 2];
            const w2 = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
            const f1 = 11 - (d.reduce((t, n, i) => t + n * w1[i], 0) % 11);
            const k1 = f1 === 11 ? 0 : f1;
            if (k1 === 10) return null;
            const d10 = [...d, k1];
            const f2 = 11 - (d10.reduce((t, n, i) => t + n * w2[i], 0) % 11);
            const k2 = f2 === 11 ? 0 : f2;
            if (k2 === 10) return null;
            return first9 + String(k1) + String(k2);
        };
        let sample1900: string | null = null;
        for (let s = 900; s <= 999 && !sample1900; s++) sample1900 = makeNo("010150", s);
        expect(validateNorgeFodselsnummer(sample1900!).valid).toBe(true);
        expect(validateNorgeFodselsnummer("01015075000").reason).toBe("date");
        let k2Zero: string | null = null;
        for (let s = 1; s < 500 && !k2Zero; s++) {
            const cand = makeNo("010190", s);
            if (cand && cand.endsWith("0")) {
                const d10 = [...cand.slice(0, 10)].map(Number);
                const w2 = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
                if (d10.reduce((t, n, i) => t + n * w2[i], 0) % 11 === 0) k2Zero = cand;
            }
        }
        expect(validateNorgeFodselsnummer(k2Zero!).valid).toBe(true);
    });

    test("Estonia double mod-11 check === 10 -> 0", () => {
        const w1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1];
        const w2 = [3, 4, 5, 6, 7, 8, 9, 1, 2, 3];
        let found: string | null = null;
        for (let serial = 0; serial <= 999 && !found; serial++) {
            const body = "3900101" + String(serial).padStart(3, "0");
            const d = [...body].map(Number);
            const r1 = d.reduce((t, n, i) => t + n * w1[i], 0) % 11;
            const r2 = d.reduce((t, n, i) => t + n * w2[i], 0) % 11;
            if (r1 === 10 && r2 === 10) found = body + "0";
        }
        expect(validateEestiIsikukood(found!).valid).toBe(true);
    });

    test("Czech/Slovak Rodne cislo month > 20 and 9-digit pre-1954", () => {
        expect(validateRodneCislo("500101123").valid).toBe(true);
        const base = 521010000;
        const digit = (11 - (base % 11)) % 11;
        expect(validateRodneCislo(`052101000${digit}`).valid).toBe(true);
    });

    test("Italy Codice Fiscale omocodia letter and female day > 40", () => {
        const cfOdd: Record<string, number> = {};
        const odd = [
            1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25,
            24, 23,
        ];
        for (let i = 0; i < 10; i++) cfOdd[String(i)] = odd[i];
        for (let i = 0; i < 26; i++) cfOdd[String.fromCharCode(65 + i)] = odd[i];
        const body = "RSSMRA85B55H50M";
        let sum = 0;
        for (let i = 0; i < 15; i++) {
            const c = body[i];
            sum += i % 2 === 0 ? cfOdd[c] : /[0-9]/.test(c) ? Number(c) : c.charCodeAt(0) - 65;
        }
        expect(validateItaliaCodiceFiscale(body + String.fromCharCode(65 + (sum % 26))).valid).toBe(
            true,
        );
    });

    test("Japan My Number remainder <= 1 -> check 0", () => {
        let found: string | null = null;
        for (let n = 0; n < 100 && !found; n++) {
            const body = "100000000" + String(n).padStart(2, "0");
            const rev = [...body].map(Number).reverse();
            const sum = rev.reduce((t, v, i) => t + v * (i < 6 ? i + 2 : i - 4), 0);
            if (sum % 11 <= 1) found = body + "0";
        }
        expect(validateNihonKojinBango(found!).valid).toBe(true);
    });

    test("Croatia OIB check === 0 (11 - a === 10) vs nonzero", () => {
        const compute = (body: string) => {
            let a = 10;
            for (const c of body) {
                a = (a + Number(c)) % 10;
                if (a === 0) a = 10;
                a = (a * 2) % 11;
            }
            return 11 - a === 10 ? 0 : 11 - a;
        };
        let zeroCheck: string | null = null;
        let nonZeroCheck: string | null = null;
        for (let i = 0; i < 100 && (!zeroCheck || !nonZeroCheck); i++) {
            const body = "12345678" + String(i).padStart(2, "0");
            const chk = compute(body);
            if (chk === 0) zeroCheck = body + "0";
            else nonZeroCheck = body + String(chk);
        }
        expect(validateHrvatskaOsobniIdentifikacijskiBroj(zeroCheck!).valid).toBe(true);
        expect(validateHrvatskaOsobniIdentifikacijskiBroj(nonZeroCheck!).valid).toBe(true);
    });

    test("Slovenia EMSO 1900s (yyy >= 100) and check === 11 -> 0", () => {
        const w = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
        let found: string | null = null;
        for (let ser = 0; ser < 100 && !found; ser++) {
            const body = "010198050" + String(ser).padStart(3, "0");
            const sum = [...body].reduce((t, c, i) => t + Number(c) * w[i], 0);
            if (sum % 11 === 0) found = body + "0";
        }
        expect(validateSlovenijaEmso(found!).valid).toBe(true);
    });

    test("Romania CNP d[0]===0, foreign resident (7), Feb 29 maxDay, remainder===10", () => {
        expect(validateRomaniaCodNumericPersonal("0900101010000").reason).toBe("structure");
        const w = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9];
        const makeCnp = (first12: string) => {
            const r = [...first12].reduce((t, c, i) => t + Number(c) * w[i], 0) % 11;
            return { full: first12 + String(r === 10 ? 1 : r), r };
        };
        expect(validateRomaniaCodNumericPersonal(makeCnp("790022901001").full).valid).toBe(true);
        expect(validateRomaniaCodNumericPersonal("7900230010010").reason).toBe("date");
        let rem10: string | null = null;
        for (let ser = 1; ser < 200 && !rem10; ser++) {
            const { full, r } = makeCnp("190010101" + String(ser).padStart(3, "0"));
            if (r === 10) rem10 = full;
        }
        expect(validateRomaniaCodNumericPersonal(rem10!).valid).toBe(true);
    });

    test("Iceland Kennitala 1800s (8), 2000s (0), and check === 11 -> 0", () => {
        const w = [3, 2, 7, 6, 5, 4, 3, 2];
        const findKt = (ddmmyy: string, centuryDigit: string, wantZero: boolean) => {
            for (let rnd = 20; rnd < 99; rnd++) {
                const body = ddmmyy + String(rnd);
                const r = [...body].reduce((t, c, i) => t + Number(c) * w[i], 0) % 11;
                const check = 11 - r;
                if (wantZero ? check === 11 : check >= 1 && check <= 9) {
                    return body + String(check === 11 ? 0 : check) + centuryDigit;
                }
            }
            return null;
        };
        expect(validateIslandKennitala(findKt("010190", "8", false)!).valid).toBe(true);
        expect(validateIslandKennitala(findKt("010110", "0", true)!).valid).toBe(true);
    });
});

describe("filter-model edge branches", () => {
    const fields: FilterField[] = [
        { id: "name", label: "Name", type: "text" },
        { id: "age", label: "Age", type: "number" },
        { id: "active", label: "Active", type: "boolean" },
        { id: "status", label: "Status", type: "select" },
        { id: "born", label: "Born", type: "partial-date" },
    ];

    test("createRule empty fields, addNode non-group target, changeField/changeOperator edges", () => {
        const blank = createRule([]);
        expect(blank.field).toBe("");
        expect(blank.operator).toBe("contains");

        const r1 = createRule(fields, "name");
        const g: FilterGroup = { type: "group", id: "g0", combinator: "and", children: [r1] };
        const unchanged = addNode(g, r1.id, blank);
        expect(unchanged.children).toHaveLength(1);

        const switchedUnknown = changeField(r1, fields, "nonexistent");
        expect(switchedUnknown.operator).toBe(r1.operator);

        const betweenRule = changeOperator(
            { ...createRule(fields, "age"), value: 10, value2: 20 },
            "between",
        );
        expect(betweenRule.value2).toBe(20);
        const notBetween = changeOperator(betweenRule, "equals");
        expect(notBetween.value2).toBeUndefined();
        const emptyOp = changeOperator(betweenRule, "is-empty");
        expect(emptyOp.value).toBeUndefined();
    });

    test("ruleIssue select without options and non-string text, toPredicate empty array / unknown op", () => {
        expect(
            ruleIssue(
                { type: "rule", id: "1", field: "status", operator: "equals", value: "x" },
                fields,
            ),
        ).toBe("unknown-option");
        expect(
            ruleIssue(
                { type: "rule", id: "2", field: "name", operator: "equals", value: 123 },
                fields,
            ),
        ).toBe("invalid-value");

        const emptyPred = toPredicate(
            {
                type: "group",
                id: "g",
                combinator: "and",
                children: [{ type: "rule", id: "r", field: "name", operator: "is-empty" }],
            },
            fields,
        );
        expect(emptyPred({ name: [] })).toBe(true);

        const bogusPred = toPredicate(
            {
                type: "group",
                id: "g",
                combinator: "and",
                children: [
                    {
                        type: "rule",
                        id: "r",
                        field: "name",
                        operator: "bogus" as unknown as "equals",
                        value: "a",
                    },
                ],
            },
            fields,
        );
        expect(bogusPred({ name: "a" })).toBe(true);
    });

    test("toSql boolean false on sqlite, postgres NOT ILIKE, inline NULL, and toOData partial-date OR", () => {
        const boolFalse: FilterGroup = {
            type: "group",
            id: "g",
            combinator: "and",
            children: [{ type: "rule", id: "r1", field: "active", operator: "is-false" }],
        };
        expect(toSql(boolFalse, fields, { dialect: "sqlite" }).params).toEqual([0]);

        const notContains: FilterGroup = {
            type: "group",
            id: "g",
            combinator: "and",
            children: [
                { type: "rule", id: "r1", field: "name", operator: "not-contains", value: "foo" },
            ],
        };
        expect(toSql(notContains, fields, { dialect: "postgres" }).sql).toContain("NOT ILIKE");

        const partialOr: FilterGroup = {
            type: "group",
            id: "g",
            combinator: "or",
            children: [
                { type: "rule", id: "r1", field: "born", operator: "gt", value: "2020-01-01" },
                { type: "rule", id: "r2", field: "name", operator: "equals", value: "Ada" },
            ],
        };
        expect(toOData(partialOr, fields)).toContain(" or ");
        expect(toOData({ ...partialOr, combinator: "and" }, fields)).toContain(" and ");
        expect(formatFilter(partialOr, fields, "sql")).toBeTruthy();
    });
});

describe("smaller shared modules edge branches", () => {
    test("colors achromatic HSL and invalid hex helpers", () => {
        expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
        expect(hexToHsl("not-a-hex")).toBeNull();
        expect(hexToHsb("not-a-hex")).toBeNull();
        expect(hexToCmyk("not-a-hex")).toBeNull();
    });

    test("critical-path invalid date and cyclic edges", () => {
        const res = criticalPath([
            { id: "a", start: "not-a-date", end: "2026-01-05" },
            { id: "b", start: "2026-01-01", end: "2026-01-03", dependsOn: ["c"] },
            { id: "c", start: "2026-01-04", end: "2026-01-06", dependsOn: ["b"] },
        ]);
        expect(res.cycle).toEqual(["b", "c"]);
    });

    test("export-data copyToClipboard when document is undefined", async () => {
        const origNav = globalThis.navigator;
        const origDoc = globalThis.document;
        vi.stubGlobal("navigator", {});
        vi.stubGlobal("document", undefined);
        try {
            expect(await copyToClipboard("hello")).toBe(false);
        } finally {
            vi.stubGlobal("navigator", origNav);
            vi.stubGlobal("document", origDoc);
        }
    });

    test("intl-labels empty string from RelativeTimeFormat hits upperFirst empty arm", () => {
        const OrigRTF = Intl.RelativeTimeFormat;
        vi.spyOn(Intl, "RelativeTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.RelativeTimeFormat>
        ) {
            const inst = new OrigRTF(...args);
            inst.format = () => "";
            return inst;
        } as unknown as typeof Intl.RelativeTimeFormat);
        try {
            const labels = intlDateTimePickerLabels("en", { confirm: "OK", cancel: "Cancel" });
            expect(labels.previousYear).toBe("");
        } finally {
            vi.restoreAllMocks();
        }
    });

    test("label-coverage deduplicates repeated keys", () => {
        const req = requiredLabels({ edit: true, undo: true, search: true, export: true });
        const keys = req.map((r) => r.key);
        expect(new Set(keys).size).toBe(keys.length);
    });

    test("label-pack plural fallback, non-string entry, and empty text-size label", () => {
        const pack: LabelPack = {
            locale: "en",
            "data-grid": {
                sortAnnouncement: "Sorted {header}",
                plain: "Plain",
                ignored: 123 as unknown as string,
            } as unknown as Record<string, string>,
            "text-size": { normal: "Normal", large: "" },
        };
        const dg = labelsFor("data-grid", pack);
        expect((dg.sortAnnouncement as (h: string, d: string) => string)("Name", "ascending")).toBe(
            "Sorted Name",
        );
        expect(dg.plain).toBe("Plain");
        expect(dg.ignored).toBeUndefined();
        expect(textSizeLabels(pack)).toEqual({ normal: "Normal" });
    });

    test("listbox-machine default now and focusedIndex fallbacks", () => {
        const s = initialListboxState(-1);
        const r1 = listboxKeydown(
            s,
            { key: "a" },
            { labels: ["Alpha", "Beta"] },
            { navigation: "active-descendant", typeahead: true },
        );
        expect(r1.state.activeIndex).toBe(0);
        const r2 = listboxKeydown(s, { key: "ArrowDown" }, { labels: ["Alpha", "Beta"] });
        expect(r2.focus).toBe(0);
    });

    test("markdown-format partial marker selection and nested quote", () => {
        const w = toggleWrap("**hello", 0, 7, "**");
        expect(w.text).toBe("****hello**");
        const q = toggleLines("> quoted", 0, 8, "quote");
        expect(q.text).toBe("quoted");
        const q2 = toggleLines("> quoted\nplain", 0, 14, "quote");
        expect(q2.text).toBe("> > quoted\n> plain");
    });

    test("org-format selection ending in newline, blank checkbox line, empty keywords/priorities, EOF property", () => {
        const h = toggleHeading("Hello\nWorld", 0, 6, 1);
        expect(h.text).toBe("* Hello\nWorld");
        const cb = cycleCheckbox("- [ ] a\n\n- [ ] b", 0, 15);
        expect(cb.text).toContain("\n\n");
        expect(cycleTodo("* Task", 0, 0, []).text).toBe("* Task");
        expect(cycleTodo("Plain", 0, 0, []).text).toBe("* Plain");
        expect(cyclePriority("* Task", 0, 0, []).text).toBe("* Task");
        const prop = addProperty("* Heading\n:PROPERTIES:\n:ID: 1\n:END:", 0, 0, "KEY");
        expect(prop.text).toContain(":KEY:");
    });

    test("theme-choice tie-break sorting by theme id", () => {
        expect(sortThemes(["b", "a"], () => "Same", "en")).toEqual(["a", "b"]);
        expect(sortThemes(["a", "b"], () => "Same", "en")).toEqual(["a", "b"]);
    });

    test("typed-fields default values {} and string export fallback", () => {
        const [f] = resolveFields([
            {
                id: "x",
                label: "X",
                format: (v, vals) => `${v}:${Object.keys(vals).length}`,
                validate: (_v, vals) => (Object.keys(vals).length === 0 ? "empty" : undefined),
                exportValue: (vals) => Object.keys(vals).length,
            },
        ]);
        expect(fieldText(f, { x: "hi" })).toBe("hi:1");
        expect(fieldText(f, undefined as unknown as Record<string, unknown>)).toBe("");
        expect(evaluateEdit(f, undefined as unknown as Record<string, unknown>, "hi")).toEqual({
            invalid: true,
            message: "empty",
        });
        expect(exportFieldCell(f, undefined as unknown as Record<string, unknown>)).toBe(0);

        const [plain] = resolveFields([{ id: "s", label: "S" }]);
        expect(exportFieldCell(plain, { s: "hello" })).toBe("hello");
    });

    test("wheel-picker watchWheelScroll horizontal, all-disabled, and already-centred", () => {
        vi.useFakeTimers();
        try {
            const list = document.createElement("div");
            list.innerHTML = `<div class="wheel-picker-option">A</div><div class="wheel-picker-option">B</div>`;
            list.getBoundingClientRect = () =>
                ({ left: 0, right: 100, width: 100, top: 0, bottom: 40, height: 40 }) as DOMRect;
            const rows = [...list.querySelectorAll<HTMLElement>(".wheel-picker-option")];
            rows[0].getBoundingClientRect = () =>
                ({ left: 25, right: 75, width: 50, top: 0, bottom: 40, height: 40 }) as DOMRect;
            rows[1].getBoundingClientRect = () =>
                ({ left: 100, right: 150, width: 50, top: 0, bottom: 40, height: 40 }) as DOMRect;

            const recentre = vi.fn();
            const pick = vi.fn();
            let options = [
                { value: "a", label: "A", disabled: true },
                { value: "b", label: "B", disabled: true },
            ];
            const stop = watchWheelScroll(list, {
                orientation: () => "horizontal",
                options: () => options,
                value: () => "a",
                pick,
                recentre,
            });
            list.dispatchEvent(new Event("scroll"));
            vi.advanceTimersByTime(200);
            expect(pick).not.toHaveBeenCalled();

            options = [
                { value: "a", label: "A" },
                { value: "b", label: "B" },
            ];
            list.dispatchEvent(new Event("scroll"));
            vi.advanceTimersByTime(200);
            expect(recentre).not.toHaveBeenCalled();
            stop();
        } finally {
            vi.useRealTimers();
        }
    });

    test("zones & zone-names edge branches", () => {
        expect(isDaylightTime("Not/A_Real_Zone", new Date("2026-06-01T00:00:00Z"))).toBe(false);
        const origDTF = Intl.DateTimeFormat;
        vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
        ) {
            const inst = new origDTF(...args);
            if (args[1]?.timeZoneName === "long") {
                inst.formatToParts = () => [];
            }
            return inst;
        } as unknown as typeof Intl.DateTimeFormat);
        try {
            const info = zoneInfo("UTC", "en", new Date("2026-06-01T00:00:00Z"));
            expect(info?.name).toBe("UTC");
        } finally {
            vi.restoreAllMocks();
        }
        const ordered = orderedZones(
            ["UTC", "Etc/UTC"],
            "en",
            new Date("2026-06-01T00:00:00Z"),
            undefined,
            { UTC: "Same", "Etc/UTC": "Same" },
        );
        expect(ordered.map((z) => z.id)).toEqual(["Etc/UTC", "UTC"]);
        const names = zoneNamesFrom({
            names: ["UTC"],
            zones: { "Etc/UTC": [0, 99] },
        });
        expect(names["Etc/UTC"]).toBe("UTC");
    });

    test("combobox-keys, command-keys, menu-keys, and overflow-navigation edge branches", () => {
        const cbRoot = document.createElement("div");
        const cbInput = document.createElement("input");
        const cbList = document.createElement("div");
        cbList.id = "cb-edge-list";
        cbInput.setAttribute("aria-controls", cbList.id);
        cbRoot.append(cbInput, cbList);
        document.body.append(cbRoot);
        let open = false;
        let chosen = "";
        const detachCb = attachCombobox(cbInput, cbList, {
            open: () => open,
            setOpen: (v) => {
                open = v;
            },
            choose: (v) => {
                chosen = v;
            },
        });
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        const opt = document.createElement("div");
        opt.setAttribute("role", "option");
        opt.textContent = "Alpha";
        cbList.append(opt);
        open = true;
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        expect(chosen).toBe("Alpha");
        detachCb();
        cbRoot.remove();

        const cmdInput = document.createElement("input");
        const cmdList = document.createElement("div");
        const detachCmd = attachCommand(cmdInput, cmdList);
        cmdInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        detachCmd();

        const emptyBtn = document.createElement("button");
        expect(
            typeaheadTarget([emptyBtn], emptyBtn, new KeyboardEvent("keydown", { key: "a" })),
        ).toBeUndefined();
        const menu = document.createElement("div");
        menu.setAttribute("role", "menubar");
        const mItem = document.createElement("button");
        mItem.setAttribute("role", "menuitem");
        mItem.textContent = "File";
        menu.append(mItem);
        document.body.append(menu);
        const detachMenu = attachMenu(menu, "horizontal");
        menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        mItem.focus();
        const upEv = new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true });
        mItem.dispatchEvent(upEv);
        menuKeydown(upEv, "horizontal");
        const downEv = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true });
        menu.dispatchEvent(downEv);
        treeItemKey(downEv, []);
        detachMenu();
        menu.remove();

        const nav = document.createElement("nav");
        nav.innerHTML = `<ul class="navigation-menu-list"><li><a href="#1">One</a></li><li class="navigation-menu-more"><button class="navigation-menu-more-button">More</button><ul id="preset-more" class="navigation-menu-more-list" hidden></ul></li></ul>`;
        document.body.append(nav);
        const ov = setupOverflowNavigation(nav)!;
        expect(ov).not.toBeNull();
        ov.update();
        ov.update();
        nav.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        ov.dispose();
        nav.remove();
    });

    test("widget-keys edge branches", () => {
        const tb = document.createElement("div");
        tb.setAttribute("role", "toolbar");
        tb.innerHTML = `<span class="non-item">x</span><button>Native</button>`;
        document.body.append(tb);
        const dTb = attachToolbar(tb);
        tb.querySelector("span")!.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        dTb();
        tb.remove();

        // RadioGroup: Space on non-button role="radio" + click on disabled radio
        const rg = document.createElement("div");
        rg.setAttribute("role", "radiogroup");
        rg.innerHTML = `<div role="radio" aria-checked="true" tabindex="0">A</div><div role="radio" aria-checked="false" aria-disabled="true" tabindex="-1">B</div>`;
        document.body.append(rg);
        const dRg = attachRadioGroup(rg);
        const radios = rg.querySelectorAll<HTMLElement>('[role="radio"]');
        const clicked = vi.fn();
        radios[0].addEventListener("click", clicked);
        radios[0].focus();
        radios[0].dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
        expect(clicked).toHaveBeenCalled();
        radios[1].click();
        expect(radios[1].getAttribute("aria-checked")).toBe("false");
        dRg();
        rg.remove();

        const sep = document.createElement("div");
        sep.setAttribute("role", "separator");
        sep.tabIndex = 0;
        document.body.append(sep);
        const dSep = attachSplitter(sep);
        sep.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
        expect(sep.getAttribute("aria-valuenow")).toBe("100");
        sep.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        sep.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        dSep();
        sep.remove();

        const tp = document.createElement("div");
        tp.className = "tree-select";
        tp.innerHTML = `<button class="tree-select-trigger" disabled>Pick</button><div id="pre-id" class="tree-select-panel" hidden><ul role="tree"><li role="treeitem" aria-expanded="true">Fruit<ul role="group"><li role="treeitem">Apple</li></ul></li></ul></div>`;
        document.body.append(tp);
        const dTp = attachTreePopup(tp, { hook: "tree-select" });
        const trig = tp.querySelector<HTMLButtonElement>(".tree-select-trigger")!;
        trig.click();
        expect(trig.getAttribute("aria-expanded")).not.toBe("true");
        trig.disabled = false;
        trig.click();
        const items = tp.querySelectorAll<HTMLElement>('[role="treeitem"]');
        items[0].focus();
        items[0].dispatchEvent(
            new KeyboardEvent("keydown", { key: "a", ctrlKey: true, bubbles: true }),
        );
        items[0].dispatchEvent(
            new KeyboardEvent("keydown", { key: "a", isComposing: true, bubbles: true }),
        );
        items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        items[0].focus();
        items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
        tp.querySelector(".tree-select-panel")!.dispatchEvent(
            new MouseEvent("click", { bubbles: true }),
        );
        dTp();
        tp.remove();

        const mp = document.createElement("div");
        mp.innerHTML = `<input role="combobox" aria-controls="m-list" /><div id="m-list" hidden><div role="option" aria-disabled="true">Disabled</div><div role="option">Plain</div></div>`;
        document.body.append(mp);
        const dMp = attachMentions(mp);
        const mIn = mp.querySelector<HTMLInputElement>("input")!;
        mIn.value = "@";
        mIn.setSelectionRange(1, 1);
        mIn.dispatchEvent(new Event("input", { bubbles: true }));
        mp.querySelectorAll<HTMLElement>('[role="option"]')[0].dispatchEvent(
            new MouseEvent("mousedown", { bubbles: true }),
        );
        mp.querySelectorAll<HTMLElement>('[role="option"]')[1].dispatchEvent(
            new MouseEvent("mousedown", { bubbles: true }),
        );
        dMp();
        mp.remove();

        const origMO = globalThis.MutationObserver;
        vi.stubGlobal("MutationObserver", undefined);
        try {
            const g = document.createElement("div");
            g.setAttribute("role", "grid");
            g.dir = "rtl";
            g.innerHTML = `<div role="row"><div role="gridcell" tabindex="0"><button>B1</button></div><div role="gridcell" tabindex="-1">C2</div></div>`;
            document.body.append(g);
            const dG = attachGrid(g);
            g.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
            const cells = g.querySelectorAll<HTMLElement>('[role="gridcell"]');
            cells[0].focus();
            cells[0].dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
            );
            cells[1].dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
            );
            dG();
            g.remove();
        } finally {
            vi.stubGlobal("MutationObserver", origMO);
        }
    });

    test("round-2 exact remaining branches across shared modules", () => {
        // calendar-system L51: RangeError when day never reaches 1
        const OrigDTF = Intl.DateTimeFormat;
        vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
        ) {
            const inst = new OrigDTF(...args);
            inst.formatToParts = () => [{ type: "day", value: "2" }];
            return inst;
        } as unknown as typeof Intl.DateTimeFormat);
        try {
            expect(() => calendarMonthLength("2026-01-01")).toThrow(RangeError);
        } finally {
            vi.restoreAllMocks();
        }

        // cell-types L278, L306, L308, L513, L751
        const linkNoAcc = resolveColumn({ id: "url", type: "link" });
        expect(linkNoAcc.exportValue?.({ url: "https://a.example" })).toBe("https://a.example");
        const rollupVal = resolveColumn({
            id: "r",
            type: "rollup",
            resultType: "text",
            reduce: () => "hi",
        });
        expect(rollupVal.exportValue?.({ r: [1] })).toBe("hi");

        // The zone validates but its first wall-time lookup fails. A formatter may be reused.
        let h23Calls = 0;
        vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
        ) {
            const inst = new OrigDTF(...args);
            if (args[1]?.hourCycle === "h23") {
                const parts = inst.formatToParts.bind(inst);
                inst.formatToParts = (date) => {
                    if (++h23Calls === 2) throw new RangeError("offset fail");
                    return parts(date);
                };
            }
            if (args[1]?.timeZoneName) {
                inst.formatToParts = () => [];
            }
            return inst;
        } as unknown as typeof Intl.DateTimeFormat);
        try {
            expect(zonedMinutes({ time: "09:30", timeZone: "America/Chicago" }, "2026-06-01")).toBe(
                570,
            );
            const tzCol = resolveColumn({
                id: "tz",
                type: "time-zone",
                locale: "en",
                referenceDate: "2026-06-01",
            });
            expect(tzCol.format?.({ time: "09:30", timeZone: "UTC" })).toContain("UTC");
        } finally {
            vi.restoreAllMocks();
        }
        // cell-types L308 (zoneLabel catch)
        vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
        ) {
            if (args[1]?.timeZoneName === "short") throw new RangeError("boom");
            return new OrigDTF(...args);
        } as unknown as typeof Intl.DateTimeFormat);
        try {
            const tzCol = resolveColumn({
                id: "tz",
                type: "time-zone",
                locale: "en",
                referenceDate: "2026-06-01",
            });
            expect(tzCol.format?.({ time: "09:30", timeZone: "UTC" })).toContain("UTC");
        } finally {
            vi.restoreAllMocks();
        }

        // national-identifiers L460: omocodia letter in day digits s[10] ('M' = 1 -> day 51 -> female day 11)
        const cfOdd: Record<string, number> = {};
        const odd = [
            1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25,
            24, 23,
        ];
        for (let i = 0; i < 10; i++) cfOdd[String(i)] = odd[i];
        for (let i = 0; i < 26; i++) cfOdd[String.fromCharCode(65 + i)] = odd[i];
        const cfBody = "RSSMRA85B5MH501";
        let cfSum = 0;
        for (let i = 0; i < 15; i++) {
            const c = cfBody[i];
            cfSum += i % 2 === 0 ? cfOdd[c] : /[0-9]/.test(c) ? Number(c) : c.charCodeAt(0) - 65;
        }
        expect(
            validateItaliaCodiceFiscale(cfBody + String.fromCharCode(65 + (cfSum % 26))).valid,
        ).toBe(true);

        // theme-choice L68: equal ids (a === b -> 0)
        expect(sortThemes(["a", "a"], () => "Same", "en")).toEqual(["a", "a"]);

        // zone-names L41: both standard & daylight undefined
        expect(zoneNamesFrom({ names: ["UTC"], zones: { "Etc/UTC": [99, 99] } })).toEqual({});

        // zones L150: isDaylightTime when jan offset is undefined (formatToParts throws on 2nd call)
        let ftpCalls = 0;
        vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
            this: unknown,
            ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
        ) {
            const inst = new OrigDTF(...args);
            const origFtp = inst.formatToParts.bind(inst);
            inst.formatToParts = (d) => {
                ftpCalls += 1;
                if (ftpCalls >= 2) throw new RangeError("boom");
                return origFtp(d);
            };
            return inst;
        } as unknown as typeof Intl.DateTimeFormat);
        try {
            expect(isDaylightTime("Pacific/Chatham", new Date("2026-06-01T12:00:00Z"))).toBe(false);
        } finally {
            vi.restoreAllMocks();
        }

        // filter-model L294: switch single-arity operator -> "in" (many) clears value
        const toMany = changeOperator(
            { type: "rule", id: "rm", field: "name", operator: "equals", value: "a" },
            "in",
        );
        expect(toMany.value).toBeUndefined();

        // typed-fields L59: format with non-empty value when values is undefined
        const [tf] = resolveFields([
            {
                id: "x",
                label: "X",
                accessor: () => "hi",
                format: (v, vals) => `${v}:${Object.keys(vals).length}`,
            },
        ]);
        expect(fieldText(tf, undefined as unknown as Record<string, unknown>)).toBe("hi:0");

        // markdown-format L74: non-asterisk marker (~~), startsWith marker, length >= 2*m, !endsWith marker
        expect(toggleWrap("~~ab", 0, 4, "~~").text).toBe("~~~~ab~~");

        // org-format L604 (unclosed drawer at EOF) & L731 (unknown tool)
        expect(addProperty("* Heading\n:PROPERTIES:\n:ID: 1", 0, 0, "KEY").text).toContain(
            ":PROPERTIES:",
        );
        expect(applyTool("unknown" as ToolId, "hi", 0, 0)).toEqual({
            text: "hi",
            start: 0,
            end: 0,
        });

        // critical-path L93: lagUnit working-days with invalid unavailable range
        const cpRes = criticalPath(
            [
                { id: "pre", start: "2026-01-01", end: "2026-01-02" },
                { id: "c1", start: "2026-01-03", end: "2026-01-04", dependsOn: ["pre", "c2"] },
                { id: "c2", start: "2026-01-05", end: "2026-01-06", dependsOn: ["c1"] },
            ],
            {
                lagUnit: "working-days",
                weekends: [0, 6],
                unavailable: [{ start: "not-a-date", end: "2026-01-05" }],
            },
        );
        expect(cpRes.cycle.length).toBeGreaterThan(0);

        // combobox-keys L31, L95, L125
        const cbRoot = document.createElement("div");
        const cbInput = document.createElement("input");
        const cbList = document.createElement("div");
        cbList.id = "cb-r2";
        cbRoot.append(cbInput, cbList);
        document.body.append(cbRoot);
        let cbOpen = false;
        const dCb = attachCombobox(cbInput, cbList, {
            open: () => cbOpen,
            setOpen: (v) => {
                cbOpen = v;
            },
            choose: () => {},
        });
        // L95: ArrowUp (no alt) with 0 options
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
        // L125: blur while closed
        cbInput.dispatchEvent(new FocusEvent("blur"));
        // L31: option with textContent === null
        const nullOpt = document.createElement("div");
        nullOpt.setAttribute("role", "option");
        Object.defineProperty(nullOpt, "textContent", { value: null });
        cbList.append(nullOpt);
        cbOpen = true;
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        cbInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        dCb();
        cbRoot.remove();

        // command-keys L51: active option + unrelated key (not Escape/Enter/Home/End/Arrow)
        const cIn = document.createElement("input");
        const cList = document.createElement("div");
        cList.innerHTML = `<div id="co1" role="option">One</div>`;
        document.body.append(cIn, cList);
        const dCmd = attachCommand(cIn, cList);
        cIn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        cIn.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        dCmd();
        cIn.remove();
        cList.remove();

        // menu-keys L74 & L137: horizontal ArrowUp on submenu opener with missing/present submenu
        const mbar = document.createElement("div");
        mbar.setAttribute("role", "menubar");
        mbar.innerHTML = `<button role="menuitem" aria-haspopup="menu" aria-controls="missing-sub" aria-expanded="true">Ghost</button><button role="menuitem" aria-haspopup="menu" aria-controls="real-sub" aria-expanded="false">File</button><div id="real-sub" role="menu" hidden><button role="menuitem">Open</button></div>`;
        document.body.append(mbar);
        const dMb = attachMenu(mbar, "horizontal");
        // L74: closeAll on focusout calls setSubmenu on Ghost whose aria-controls does not exist
        mbar.dispatchEvent(new FocusEvent("focusout", { relatedTarget: document.body }));
        const ghost = mbar.querySelectorAll<HTMLElement>('[role="menuitem"]')[0];
        ghost.focus();
        ghost.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        const fileBtn = mbar.querySelectorAll<HTMLElement>('[role="menuitem"]')[1];
        fileBtn.focus();
        fileBtn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
        // L137 false arm: horizontal key that is not Enter/Space/ArrowDown/ArrowUp on submenu opener
        fileBtn.focus();
        fileBtn.dispatchEvent(new KeyboardEvent("keydown", { key: "x", bubbles: true }));
        dMb();
        mbar.remove();

        // overflow-navigation L88 (undefined columnGap -> ?? "") & L112 (non-Escape key on .navigation-menu-more)
        const origGCS = window.getComputedStyle;
        vi.spyOn(window, "getComputedStyle").mockImplementation(
            () => ({}) as unknown as CSSStyleDeclaration,
        );
        try {
            const nav = document.createElement("nav");
            nav.innerHTML = `<ul class="navigation-menu-list"><li><a href="#1">One</a></li><li class="navigation-menu-more"><button class="navigation-menu-more-button">More</button><ul class="navigation-menu-more-list" hidden></ul></li></ul>`;
            document.body.append(nav);
            const ov = setupOverflowNavigation(nav)!;
            nav.querySelector(".navigation-menu-more")!.dispatchEvent(
                new KeyboardEvent("keydown", { key: "a", bubbles: true }),
            );
            ov.dispose();
            nav.remove();
        } finally {
            window.getComputedStyle = origGCS;
            vi.restoreAllMocks();
        }

        // wheel-picker settle: horizontal, nothing enabled, and the held option already centred. It settles a quiet spell
        // after the last event, never at scrollend itself (tasks.md P96-T56).
        vi.useFakeTimers();
        const wpList = document.createElement("div");
        wpList.innerHTML = `<div role="option">A</div><div role="option">B</div>`;
        wpList.getBoundingClientRect = () =>
            ({ left: 0, right: 100, width: 100, top: 0, bottom: 40, height: 40 }) as DOMRect;
        const wpRows = [...wpList.querySelectorAll<HTMLElement>('[role="option"]')];
        wpRows[0].getBoundingClientRect = () =>
            ({ left: 25, right: 75, width: 50, top: 0, bottom: 40, height: 40 }) as DOMRect;
        wpRows[1].getBoundingClientRect = () =>
            ({ left: 100, right: 150, width: 50, top: 0, bottom: 40, height: 40 }) as DOMRect;
        let wpOpts = [
            { value: "a", label: "A", disabled: true },
            { value: "b", label: "B", disabled: true },
        ];
        const wpChoose = vi.fn();
        const wpRecentre = vi.fn();
        const stopWp = watchWheelScroll(wpList, {
            orientation: () => "horizontal",
            disabled: () => false,
            options: () => wpOpts,
            selected: () => 0,
            choose: wpChoose,
            recentre: wpRecentre,
        });
        wpList.dispatchEvent(new Event("wheel"));
        wpList.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(wpChoose).not.toHaveBeenCalled();
        wpOpts = [
            { value: "a", label: "A" },
            { value: "b", label: "B" },
        ];
        wpList.dispatchEvent(new Event("wheel"));
        wpList.dispatchEvent(new Event("scrollend"));
        vi.advanceTimersByTime(WHEEL_SCROLL_SETTLE_MS + 1);
        expect(wpRecentre).not.toHaveBeenCalled();
        stopWp();
        vi.useRealTimers();

        // widget-keys remaining 12 branches
        // L180: Enter on non-button radio
        const rg2 = document.createElement("div");
        rg2.setAttribute("role", "radiogroup");
        rg2.innerHTML = `<div role="radio" aria-checked="true" tabindex="0">A</div>`;
        document.body.append(rg2);
        const dRg2 = attachRadioGroup(rg2);
        const r2 = rg2.querySelector<HTMLElement>('[role="radio"]')!;
        r2.focus();
        r2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        dRg2();
        rg2.remove();

        // L244: splitter starting at 0, Enter restores fallback aria-valuemax (100)
        const sep2 = document.createElement("div");
        sep2.setAttribute("role", "separator");
        sep2.setAttribute("aria-valuenow", "0");
        sep2.tabIndex = 0;
        document.body.append(sep2);
        const dSep2 = attachSplitter(sep2);
        sep2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        expect(sep2.getAttribute("aria-valuenow")).toBe("100");
        dSep2();
        sep2.remove();

        // L334, L357, L362, L405, L457: tree-popup disabled trigger click, empty tree open, closed focusout, leaf ArrowRight, null textContent
        const tpEmpty = document.createElement("div");
        tpEmpty.className = "tree-select";
        tpEmpty.innerHTML = `<button class="tree-select-trigger">Pick</button><div class="tree-select-panel" hidden><ul role="tree"></ul></div>`;
        document.body.append(tpEmpty);
        const dTpEmpty = attachTreePopup(tpEmpty, { hook: "tree-select" });
        // L362: focusout while already closed -> setOpen(false) when !isOpen()
        tpEmpty.dispatchEvent(new FocusEvent("focusout", { relatedTarget: document.body }));
        // L357: opening empty tree calls focusItem(undefined)
        tpEmpty.querySelector<HTMLButtonElement>(".tree-select-trigger")!.click();
        dTpEmpty();
        tpEmpty.remove();

        const tp2 = document.createElement("div");
        tp2.className = "tree-select";
        tp2.innerHTML = `<button class="tree-select-trigger" disabled>Pick</button><div class="tree-select-panel" hidden><ul role="tree"><li role="treeitem">Leaf</li></ul></div>`;
        document.body.append(tp2);
        const dTp2 = attachTreePopup(tp2, { hook: "tree-select" });
        const trig2 = tp2.querySelector<HTMLButtonElement>(".tree-select-trigger")!;
        // L405: direct MouseEvent("click") on disabled trigger
        trig2.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        trig2.disabled = false;
        trig2.click();
        const leafItem = tp2.querySelector<HTMLElement>('[role="treeitem"]')!;
        // L334: child node with null textContent
        Object.defineProperty(leafItem.firstChild!, "textContent", { value: null });
        leafItem.focus();
        // L457: ArrowRight on leaf (expanded === null) & L285 non-printable key
        leafItem.dispatchEvent(new KeyboardEvent("keydown", { key: "F1", bubbles: true }));
        leafItem.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        // Typeahead reads ownText -> exercises L334
        leafItem.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
        dTp2();
        tp2.remove();

        // L502: mentions without aria-controls
        const mpNoCtrl = document.createElement("div");
        mpNoCtrl.innerHTML = `<input role="combobox" />`;
        document.body.append(mpNoCtrl);
        attachMentions(mpNoCtrl)();
        mpNoCtrl.remove();

        // L541 & L595: mentions click on non-option + click on option with null textContent
        const mp2 = document.createElement("div");
        mp2.innerHTML = `<input role="combobox" aria-controls="m-list2" /><div id="m-list2" hidden><span class="hdr">Header</span><div role="option"></div></div>`;
        document.body.append(mp2);
        const dMp2 = attachMentions(mp2);
        const mIn2 = mp2.querySelector<HTMLInputElement>("input")!;
        mIn2.value = "@";
        Object.defineProperty(mIn2, "selectionStart", { value: null, configurable: true });
        mIn2.dispatchEvent(new Event("input", { bubbles: true }));
        const opt2 = mp2.querySelector<HTMLElement>('[role="option"]')!;
        Object.defineProperty(opt2, "textContent", { value: null });
        mp2.querySelector(".hdr")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        opt2.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        dMp2();
        mp2.remove();
    });
});
