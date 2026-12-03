// Funding (tasks.md P54-T8), as an Alpine component. A pledge keeps its original currency; received and outstanding come from
// the payments. Grants recommended, awarded and paid out are never added together. A modelled estimate carries its version, units
// and uncertainty in the chart's name, the table and the download alike. e2e/funding.spec.ts checks it.

const MONEY = {
    GBP: new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }),
    EUR: new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" }),
};
const COUNT = new Intl.NumberFormat("en-GB");

export default (Alpine) =>
    Alpine.data("lilyFunding", () => ({
        // Amounts in minor units of their own currency, never converted.
        pledges: [
            {
                donor: "A Foundation (invented)",
                currency: "EUR",
                pledged: 10000,
                schedule: "Four quarterly payments of €25",
                payments: [2500],
            },
            {
                donor: "B Trust (invented)",
                currency: "GBP",
                pledged: 50000,
                schedule: "One payment",
                payments: [],
            },
        ],
        grants: [
            {
                project: "Reading club (invented)",
                recommended: 300000,
                awarded: 300000,
                disbursed: 150000,
            },
            { project: "Winter warm space (invented)", recommended: 200000 },
        ],
        estimate: {
            what: "Children reached by the reading club by the end of 2027",
            model: "Reach model version 2.1 (invented), run 20 November 2026",
            central: 1200,
            low: 900,
            high: 1600,
        },
        money(minor, currency) {
            return MONEY[currency].format(minor / 100);
        },
        received(p) {
            return p.payments.reduce((a, b) => a + b, 0);
        },
        outstanding(p) {
            const left = p.pledged - this.received(p);
            const shown = this.money(Math.max(left, 0), p.currency);
            return left < 0 ? `${shown}; overpaid by ${this.money(-left, p.currency)}` : shown;
        },
        stage(minor, none) {
            return minor === undefined ? none : this.money(minor, "GBP");
        },
        count(n) {
            return COUNT.format(n);
        },
        x(n) {
            return 10 + (n / 2000) * 280;
        },
        estimateWords() {
            const e = this.estimate;
            return `${e.what}: an estimate of ${this.count(e.central)} children (80% interval ${this.count(e.low)} to ${this.count(e.high)}), ${e.model}`;
        },
        download() {
            const e = this.estimate;
            const quote = (v) =>
                /[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
            const row = [e.what, "children", e.model, e.central, e.low, e.high, "80% interval"]
                .map(quote)
                .join(",");
            const csv = `measure,units,model,central,low,high,interval\n${row}\n`;
            const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = "reading-club-estimate.csv";
            a.click();
            URL.revokeObjectURL(url);
        },
    }));
