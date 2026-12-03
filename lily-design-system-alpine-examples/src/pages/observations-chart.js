// The observations chart (spec/healthcare-ui item 9, P27-T9; P61-T1; P61-T3), as an Alpine component. One list of readings drives
// the headline, the chart, its name and the table. The time axis is elapsed time over a fixed period, so a revealed reading moves
// nothing already plotted. A dictated reading reaches the chart only on Confirm, as exactly one reading with the reviewed value; the
// score is shown, never computed here. e2e/observations-chart.spec.ts checks it.

const ALL = [
    {
        time: "06:00",
        rate: 18,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "07:00",
        rate: 19,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "10:00",
        rate: 20,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "14:00",
        rate: 23,
        code: "H",
        flag: "High",
        score: 2,
        band: "low",
        bandWords: "Low",
        escalation: "Ward-based response",
    },
    {
        time: "18:00",
        rate: 26,
        code: "H",
        flag: "High",
        score: 5,
        band: "medium",
        bandWords: "Medium",
        escalation: "Urgent ward-based response",
    },
    {
        time: "22:00",
        rate: 16,
        code: "N",
        score: 1,
        band: "low",
        bandWords: "Low",
        escalation: "Ward-based response",
    },
];
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toX = (t) =>
    20 + ((minutes(t) - minutes("06:00")) / (minutes("22:00") - minutes("06:00"))) * 180;
const toY = (r) => 100 - (r - 5) * 1.8;

export default (Alpine) =>
    Alpine.data("lilyObservationsChart", () => ({
        all: ALL,
        shown: 5,
        added: [],
        dictatedAt: "19:00",
        rate: "",
        error: "",
        status: "",
        ready: false,
        init() {
            this.ready = true;
        },
        readings() {
            return [...ALL.slice(0, this.shown), ...this.added].sort(
                (a, b) => minutes(a.time) - minutes(b.time),
            );
        },
        latest() {
            const list = this.readings();
            return list[list.length - 1];
        },
        chartLabel() {
            const list = this.readings();
            const first = list[0];
            const last = list[list.length - 1];
            return `Respiration rate, ${first.rate} breaths per minute at ${first.time}, ${last.rate} at ${last.time}`;
        },
        // The chart's line and marks, as SVG markup built from this page's own readings.
        chartSvg() {
            const list = this.readings();
            const points = list.map((r) => `${toX(r.time)},${toY(r.rate)}`).join(" ");
            const marks = list
                .map(
                    (r) =>
                        `<circle cx="${toX(r.time)}" cy="${toY(r.rate)}" r="2.5" fill="currentColor" data-time="${r.time}"></circle>`,
                )
                .join("");
            return `<svg viewBox="0 0 220 110" width="100%" aria-hidden="true"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2"></polyline>${marks}</svg>`;
        },
        reviewed() {
            const v = this.rate.trim();
            return /^\d{1,3}$/.test(v) ? Number(v) : undefined;
        },
        cancel() {
            this.rate = "";
            this.error = "";
            this.status = "Dictated reading discarded; the chart is unchanged";
        },
        // Nothing reaches the chart until Confirm, and then exactly one reading with the reviewed value.
        confirm() {
            const value = this.reviewed();
            if (value === undefined || value < 1) {
                this.error =
                    "Choose what was said, or type the rate as a whole number of breaths per minute";
                this.status = "";
                this.$nextTick(() => document.getElementById("dictated-rate").focus());
                return;
            }
            const high = value > 20;
            const low = value < 12;
            this.added.push({
                time: this.dictatedAt,
                rate: value,
                code: high ? "H" : low ? "L" : "N",
                flag: high ? "High" : low ? "Low" : undefined,
            });
            this.status = `Added ${value} breaths/min at ${this.dictatedAt}`;
            this.rate = "";
            this.error = "";
        },
    }));
