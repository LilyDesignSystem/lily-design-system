// District immunization coverage (tasks.md P53-T4), as an Alpine component. shared/coverage.ts publishes each district as one of
// four kinds (a figure, no report, a zero target group, suppressed), and a suppressed district has no numbers anywhere: not in the
// table, the chart, the total, the CSV or the drill-down. The total names the districts it leaves out. The drill-down's named
// follow-up list is shown only to a role allowed to see that district. e2e/immunization-coverage.spec.ts checks it.
import { publish, total, toCsv, RAW_REPORTS, SUPPRESS_BELOW } from "../../../shared/coverage.ts";

const PCT = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 0 });
const CELLS = RAW_REPORTS.map(publish);

export default (Alpine) =>
    Alpine.data("lilyImmunizationCoverage", () => ({
        cells: CELLS,
        sum: total(CELLS),
        // Invented follow-up lists, by district; only a role allowed to see a district gets its names.
        followUp: {
            North: ["Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"],
            East: ["Child C (invented), due MMR dose 2"],
        },
        roles: { analyst: [], north: ["North"] },
        role: "analyst",
        selected: null,
        ready: false,
        init() {
            this.ready = true;
        },
        pct: (v) => PCT.format(v),
        // What a cell says, in words, in the table, the chart's description and the drill-down alike.
        words(c) {
            if (c.kind === "coverage")
                return `${PCT.format(c.percent)} (${c.numerator} of ${c.denominator.value}${c.denominator.estimated ? ", estimated" : ""})`;
            if (c.kind === "zero-denominator")
                return "Not calculated: no children in the target group";
            if (c.kind === "missing") return "No report received";
            return `Suppressed: fewer than ${SUPPRESS_BELOW} children`;
        },
        chartLabel() {
            return `MMR dose 1 coverage by district: ${this.cells.map((c) => `${c.district} ${this.words(c)}`).join("; ")}`;
        },
        // The chart's bars, as SVG markup. District names and figures are this page's own constants, never user input.
        chartSvg() {
            const rows = this.cells.map((c, i) => {
                const y = i * 22;
                const name = `<text x="0" y="${y + 16}" font-size="11" fill="currentColor">${c.district}</text>`;
                if (c.kind !== "coverage") {
                    const note =
                        c.kind === "missing"
                            ? "no report"
                            : c.kind === "suppressed"
                              ? "suppressed"
                              : "not calculated";
                    return `<g>${name}<text x="60" y="${y + 16}" font-size="11" fill="currentColor" font-style="italic">${note}</text></g>`;
                }
                const w = Math.max(1, c.percent * 200);
                return `<g>${name}<rect x="60" y="${y + 5}" width="${w}" height="14" fill="currentColor" data-district="${c.district}"></rect><text x="${66 + w}" y="${y + 16}" font-size="11" fill="currentColor">${PCT.format(c.percent)}</text></g>`;
            });
            return `<svg viewBox="0 0 320 ${this.cells.length * 22 + 10}" width="100%" aria-hidden="true">${rows.join("")}</svg>`;
        },
        chosen() {
            return this.cells.find((c) => c.district === this.selected);
        },
        // Focus moves to the drill-down's heading each time a district is chosen.
        choose(district) {
            this.selected = district;
            this.$nextTick(() => document.getElementById("coverage-detail-heading")?.focus());
        },
        download() {
            const url = URL.createObjectURL(new Blob([toCsv(this.cells)], { type: "text/csv" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = "immunization-coverage.csv";
            a.click();
            URL.revokeObjectURL(url);
        },
    }));
