// District immunization coverage (tasks.md P53-T4): the figures as a page may show them. Suppression happens here, before
// anything is displayed, so a suppressed district has no numbers anywhere downstream: not in the table, the total, the
// export or the drill-down. Every figure is invented.

// `revised` is the date a denominator was revised, shown beside the figure it changed (P54-T5).
export type Denominator =
    | { value: number; estimated: false; revised?: string }
    | { value: number; estimated: true; source: string; revised?: string };

export type RawReport =
    | { district: string; received: true; numerator: number; denominator: Denominator }
    | { district: string; received: false };

/** A cell as it may be published: one of four kinds, which are never shown the same way. */
export type Cell =
    | {
          district: string;
          kind: "coverage";
          numerator: number;
          denominator: Denominator;
          percent: number;
      }
    | { district: string; kind: "zero-denominator" }
    | { district: string; kind: "missing" }
    | { district: string; kind: "suppressed" };

/** Counts below this, of vaccinated or of not vaccinated, could identify a child, so the district is suppressed. */
export const SUPPRESS_BELOW = 5;

export function publish(raw: RawReport): Cell {
    if (!raw.received) return { district: raw.district, kind: "missing" };
    const { numerator, denominator } = raw;
    if (denominator.value === 0) return { district: raw.district, kind: "zero-denominator" };
    const others = denominator.value - numerator;
    if ((numerator > 0 && numerator < SUPPRESS_BELOW) || (others > 0 && others < SUPPRESS_BELOW))
        return { district: raw.district, kind: "suppressed" };
    return {
        district: raw.district,
        kind: "coverage",
        numerator,
        denominator,
        percent: numerator / denominator.value,
    };
}

/** The total over districts with a published coverage figure only, and the districts it leaves out, by name. */
export function total(cells: Cell[]) {
    const counted = cells.filter(
        (c): c is Extract<Cell, { kind: "coverage" }> => c.kind === "coverage",
    );
    const numerator = counted.reduce((n, c) => n + c.numerator, 0);
    const denominator = counted.reduce((n, c) => n + c.denominator.value, 0);
    return {
        numerator,
        denominator,
        percent: denominator > 0 ? numerator / denominator : undefined,
        estimated: counted.some((c) => c.denominator.estimated),
        excluded: cells.filter((c) => c.kind !== "coverage").map((c) => c.district),
    };
}

/** The table as CSV, with each kind in words and no numbers for a district that has none to show. */
export function toCsv(cells: Cell[]): string {
    const rows = [
        ["District", "Status", "Vaccinated", "Target group", "Target group source", "Coverage"],
    ];
    for (const c of cells) {
        if (c.kind === "coverage")
            rows.push([
                c.district,
                "reported",
                String(c.numerator),
                String(c.denominator.value),
                c.denominator.estimated ? c.denominator.source : "register",
                `${Math.round(c.percent * 100)}%`,
            ]);
        else rows.push([c.district, c.kind, "", "", "", ""]);
    }
    return (
        rows
            .map((r) =>
                r.map((v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v)).join(","),
            )
            .join("\n") + "\n"
    );
}

export const RAW_REPORTS: RawReport[] = [
    {
        district: "North",
        received: true,
        numerator: 80,
        denominator: { value: 100, estimated: false },
    },
    {
        district: "East",
        received: true,
        numerator: 80,
        denominator: { value: 125, estimated: true, source: "census projection for 2026" },
    },
    {
        district: "South",
        received: true,
        numerator: 0,
        denominator: { value: 90, estimated: false },
    },
    { district: "West", received: false },
    {
        district: "Lakes",
        received: true,
        numerator: 0,
        denominator: { value: 0, estimated: false },
    },
    {
        district: "Hills",
        received: true,
        numerator: 3,
        denominator: { value: 4, estimated: false },
    },
];
