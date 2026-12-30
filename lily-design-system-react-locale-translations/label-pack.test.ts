import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
    fillTemplate,
    isPluralForms,
    labelsFor,
    mergedLabels,
    packKeys,
    SPEC,
    textSizeLabels,
    AWAITING_DRAFTS,
    pickerBarLabels,
    pickerLabels,
    PICKER_LABEL_KEYS,
    shareLabels,
    sortableMessages,
    dateTimeNowInputLabels,
    type LabelHelper,
    type LabelPack,
} from "./label-pack.js";

const dir = join(dirname(fileURLToPath(import.meta.url)), "label-packs");
const files = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
const packs = new Map<string, LabelPack>(
    files.map((f) => [
        f.replace(/\.json$/, ""),
        JSON.parse(readFileSync(join(dir, f), "utf8")) as LabelPack,
    ]),
);
const english = packs.get("en-001")!;
const SECTIONS = [
    "common",
    "data-grid",
    "kanban-board",
    "calendar",
    "gantt-chart",
    "filter",
    "text-size",
    "pickers",
    "sortable",
    "forms",
] as const;
const HELPERS: LabelHelper[] = ["data-grid", "kanban-board", "calendar", "gantt-chart", "filter"];

describe("sortable move announcements", () => {
    it("keeps item text literal and writes both numbers in the pack's locale", () => {
        for (const pack of packs.values()) {
            const { moveAnnouncement } = sortableMessages(pack);
            const format = new Intl.NumberFormat(pack.locale);
            const message = moveAnnouncement!("A {count} $&", 1234, 5678);
            expect(message).toContain("A {count} $&");
            expect(message).toContain(format.format(1234));
            expect(message).toContain(format.format(5678));
            expect(message).not.toMatch(/\{item\}|\{position\}/);
        }
    });

    it("matches the example's polite status and omits missing or blank messages", () => {
        expect(sortableMessages(english).moveAnnouncement!("Pain in my knee", 3, 5)).toBe(
            "Pain in my knee moved to position 3 of 5.",
        );
        expect(sortableMessages({ ...english, sortable: undefined })).toEqual({});
        expect(sortableMessages({ ...english, sortable: { moveAnnouncement: " " } })).toEqual({});
    });
});

/** Every message of a pack with its path, e.g. `data-grid.sortAnnouncement.ascending`; plural forms are one message. */
function leaves(pack: LabelPack): Map<string, string> {
    const out = new Map<string, string>();
    for (const section of SECTIONS) {
        for (const [key, value] of Object.entries(pack[section] ?? {})) {
            if (typeof value === "string") out.set(`${section}.${key}`, value);
            else if (isPluralForms(value))
                out.set(`${section}.${key}`, Object.values(value).join(" "));
            else
                for (const [sub, text] of Object.entries(value as Record<string, string>))
                    out.set(`${section}.${key}.${sub}`, text);
        }
    }
    return out;
}

const placeholders = (s: string): string[] => [
    ...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1])),
];

describe("label packs", () => {
    it("English is the base and is marked reviewed", () => {
        expect(english.reviewed).toBe(true);
        expect(leaves(english).size).toBeGreaterThan(150);
    });

    for (const [locale, pack] of packs) {
        describe(locale, () => {
            it("names its own locale and says whether it is reviewed", () => {
                expect(pack.locale).toBe(locale);
                expect(typeof pack.reviewed).toBe("boolean");
            });

            it("has exactly the English keys, every one non-empty", () => {
                const base = leaves(english);
                const mine = leaves(pack);
                // A key awaiting drafts may be missing; one that is present is checked like any other.
                const wanted = [...base.keys()].filter(
                    (key) => mine.has(key) || !AWAITING_DRAFTS.includes(key),
                );
                expect([...mine.keys()].sort()).toEqual(wanted.sort());
                for (const [path, text] of mine) expect(text.trim(), path).not.toBe("");
            });

            it("keeps every placeholder the English uses, and invents none", () => {
                const base = leaves(english);
                for (const [path, text] of leaves(pack)) {
                    expect(placeholders(text).sort(), `${locale} ${path}`).toEqual(
                        placeholders(base.get(path)!).sort(),
                    );
                }
            });

            it("builds working labels for every helper, with no placeholder left over", () => {
                for (const helper of HELPERS) {
                    const labels = labelsFor(helper, pack);
                    for (const [key, value] of Object.entries(labels)) {
                        if (typeof value !== "function") continue;
                        const params = SPEC[helper][key];
                        if (!params) continue;
                        const args = params.map((param) => {
                            if (param.startsWith("@")) return pickSelect(pack, helper, key);
                            if (param.includes("="))
                                return {
                                    card: { title: "T" },
                                    column: { title: "T" },
                                    lane: { title: "T" },
                                    task: { label: "T" },
                                    calendarEvent: { title: "T" },
                                    baseline: { start: "S", end: "E" },
                                }[param.split("|")[0].split("=")[1].split(".")[0]];
                            return "x";
                        });
                        const result = (value as (...a: unknown[]) => string)(...args);
                        expect(result, `${locale} ${helper}.${key}`).not.toMatch(/\{\w+\}/);
                        expect(result.trim(), `${locale} ${helper}.${key}`).not.toBe("");
                    }
                }
            });
        });
    }

    it("fills the English templates as written", () => {
        const grid = labelsFor("data-grid", english) as Record<string, (...a: unknown[]) => string>;
        expect(grid.pageStatus(2, 5, 47)).toBe("Page 2 of 5 (47 rows)");
        expect(grid.sortAnnouncement("Name", "descending")).toBe("Sorted by Name, descending");
        expect(grid.exportAnnouncement("xlsx", 3, "a.xlsx")).toBe("Exported 3 as XLSX: a.xlsx");
        const kanban = labelsFor("kanban-board", english) as Record<
            string,
            (...a: unknown[]) => string
        >;
        expect(kanban.moveButton({ title: "Fix bug" })).toBe("Move Fix bug");
        expect(kanban.collapseColumn({ title: "Done" }, true)).toBe("Expand Done");
        expect(kanban.moveFailed("A", "B", new Error("offline"))).toBe(
            "A could not move to B: offline",
        );
        const calendar = labelsFor("calendar", english) as Record<
            string,
            (...a: unknown[]) => string
        >;
        expect(calendar.next("four-week")).toBe("Next four weeks");
        const gantt = labelsFor("gantt-chart", english) as Record<
            string,
            (...a: unknown[]) => string
        >;
        expect(gantt.dependencySummary(["A", "B"])).toBe("Depends on A, B");
        expect(gantt.baselineSummary("T", { start: "2026-01-01", end: "2026-01-05" }, 2)).toBe(
            "T: planned 2026-01-01 to 2026-01-05, variance 2 days",
        );
        const calendarFb = labelsFor("calendar", english) as Record<
            string,
            (...a: unknown[]) => string
        >;
        expect(calendarFb.eventMoveAnnouncement({ id: "e7" }, "2026-01-02")).toBe(
            "e7 moved to 2026-01-02",
        );
        expect(calendarFb.eventMoveAnnouncement({ id: "e7", title: "Dentist" }, "2026-01-02")).toBe(
            "Dentist moved to 2026-01-02",
        );
        const filter = labelsFor("filter", english) as Record<string, (...a: unknown[]) => string>;
        expect(filter.operatorName("not-contains", {})).toBe("does not contain");
        expect(filter.rule(2)).toBe("Condition 2");
    });

    it("the filter takes no export labels; the data grid takes no search announcement", () => {
        expect("export" in labelsFor("filter", english)).toBe(false);
        expect("searchAnnouncement" in labelsFor("data-grid", english)).toBe(false);
    });

    it("an unknown placeholder is left as written", () => {
        expect(fillTemplate("a {x} {y}", { x: "1" })).toBe("a 1 {y}");
    });
});

/** A value that selects a branch of the template for `key`: the first branch the pack defines. */
function pickSelect(pack: LabelPack, helper: LabelHelper, key: string): string {
    const own = (pack[helper] ?? {})[key] ?? (pack.common ?? {})[key];
    return Object.keys(own as Record<string, string>)[0];
}

describe("textSizeLabels", () => {
    const SIZES = ["largest", "larger", "large", "normal", "small", "smaller", "smallest"];
    // The user-chosen steps below smallest (tasks.md P96-T40); English has them, the other packs await drafts.
    const USER_CHOSEN = ["tiny", "tinier", "tiniest"];
    it("gives the seven sizes in every pack, all different, then any user-chosen step it has", () => {
        for (const [locale, pack] of packs) {
            const labels = textSizeLabels(pack);
            const keys = Object.keys(labels);
            expect(keys.slice(0, 7), locale).toEqual(SIZES);
            expect(keys.slice(7), locale).toEqual(USER_CHOSEN.filter((size) => size in labels));
            if (locale !== "pcm-001" && locale !== "sco-001")
                expect(new Set(Object.values(labels)).size, locale).toBe(keys.length);
        }
    });
    it("reads English and Spanish as specified", () => {
        expect(Object.values(textSizeLabels(packs.get("en-001")!))).toEqual([
            ...SIZES,
            ...USER_CHOSEN,
        ]);
        expect(textSizeLabels(packs.get("es-001")!).largest).toBe("el más grande");
    });
    it("lists the user-chosen steps English has as awaiting drafts in the other languages", () => {
        expect(AWAITING_DRAFTS).toEqual(
            expect.arrayContaining(USER_CHOSEN.map((size) => `text-size.${size}`)),
        );
        for (const key of AWAITING_DRAFTS) expect(leaves(english).has(key), key).toBe(true);
    });
    it("omits a size the pack lacks", () => {
        expect(textSizeLabels({ locale: "xx", reviewed: false })).toEqual({});
    });
});

describe("dateTimeNowInputLabels", () => {
    it("names all three controls in every pack, three different names each", () => {
        for (const [locale, pack] of packs) {
            const labels = dateTimeNowInputLabels(pack);
            expect(Object.keys(labels), locale).toEqual(["dateLabel", "timeLabel", "nowLabel"]);
            expect(new Set(Object.values(labels)).size, locale).toBe(3);
        }
    });
    it("reads English and Spanish as specified", () => {
        expect(dateTimeNowInputLabels(packs.get("en-001")!)).toEqual({
            dateLabel: "Date",
            timeLabel: "Time",
            nowLabel: "Now",
        });
        expect(dateTimeNowInputLabels(packs.get("es-001")!)).toEqual({
            dateLabel: "Fecha",
            timeLabel: "Hora",
            nowLabel: "Ahora",
        });
    });
    it("omits a name the pack lacks or leaves empty", () => {
        expect(dateTimeNowInputLabels({ locale: "xx", reviewed: false })).toEqual({});
        expect(
            dateTimeNowInputLabels({
                locale: "xx",
                reviewed: false,
                "date-time-now-input": { date: "D", now: "" },
            }),
        ).toEqual({ dateLabel: "D" });
    });
});

describe("mergedLabels and packKeys", () => {
    const helpers: LabelHelper[] = [
        "data-grid",
        "kanban-board",
        "calendar",
        "gantt-chart",
        "filter",
    ];

    it("packKeys lists exactly the keys mergedLabels holds, for every helper", () => {
        for (const h of helpers) {
            expect(packKeys(h, english).sort()).toEqual(
                Object.keys(mergedLabels(h, english)).sort(),
            );
        }
    });

    it("the helper's own section wins over a common label of the same name", () => {
        const pack = {
            common: { search: "COMMON" },
            "data-grid": { search: "OWN" },
        } as unknown as LabelPack;
        expect(mergedLabels("data-grid", pack)).toEqual({ search: "OWN" });
        expect(
            mergedLabels("data-grid", { common: { search: "COMMON" } } as unknown as LabelPack),
        ).toEqual({
            search: "COMMON",
        });
    });

    it("a pack with no common section and no helper section has no keys", () => {
        expect(packKeys("filter", {} as LabelPack)).toEqual([]);
        expect(mergedLabels("filter", {} as LabelPack)).toEqual({});
    });
});

describe("picker labels", () => {
    it("every pack names every picker, in its own words", () => {
        for (const [locale, pack] of packs) {
            const labels = pickerLabels(pack);
            expect(Object.keys(labels).sort(), locale).toEqual([...PICKER_LABEL_KEYS].sort());
            for (const [key, text] of Object.entries(labels)) {
                expect(text!.trim(), `${locale} ${key}`).not.toBe("");
            }
        }
    });

    it("English reads Places, Search, Themes, Locales, Text Sizes and Share", () => {
        expect(pickerLabels(english)).toMatchObject({
            link: "Places",
            search: "Search",
            theme: "Themes",
            locale: "Locales",
            textSize: "Text Sizes",
            share: "Share",
        });
    });

    it("the search labels reuse the pack's own word for search", () => {
        for (const [locale, pack] of packs) {
            const search = pack.common?.search;
            const labels = pickerLabels(pack);
            expect(labels.search, locale).toBe(search);
            expect(labels.searchInput, locale).toBe(search);
            expect(labels.searchSubmit, locale).toBe(search);
        }
    });

    it("pickerBarLabels holds exactly the nine names the picker bar takes", () => {
        expect(Object.keys(pickerBarLabels(english)).sort()).toEqual([
            "link",
            "locale",
            "search",
            "searchInput",
            "searchSubmit",
            "share",
            "textSize",
            "theme",
            "timeZone",
        ]);
    });

    it("shareLabels renames the three messages to the share picker's props", () => {
        expect(shareLabels(english)).toEqual({
            copyLabel: "Copy link",
            copiedLabel: "Link copied",
            copyFailedLabel: "Could not copy the link",
        });
    });

    it("a key a pack lacks or leaves empty is omitted, never filled from another language", () => {
        const pack = { pickers: { theme: "Themes", locale: "", share: 4 } } as unknown as LabelPack;
        expect(pickerLabels(pack)).toEqual({ theme: "Themes" });
        expect(pickerBarLabels(pack)).toEqual({ theme: "Themes" });
        expect(shareLabels(pack)).toEqual({});
        expect(pickerLabels({} as unknown as LabelPack)).toEqual({});
        expect(shareLabels({ pickers: { copyLink: "Copy" } } as unknown as LabelPack)).toEqual({
            copyLabel: "Copy",
        });
    });

    it("right-to-left packs name the pickers in their own script", () => {
        for (const [locale, pack] of packs) {
            if (pack.direction !== "rtl") continue;
            expect(pickerLabels(pack).theme, locale).toMatch(/[\u0590-\u08FF]/);
        }
    });
});
