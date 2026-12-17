/**
 * One table of clinical state transitions, run by every catalog through its own update (tasks.md P50-T6, spec/healthcare-ui).
 *
 * Each transition is a mounted component given one complete set of props after another; a prop a step does not name is
 * removed. After each step the rendered output is checked: the words it must show, the words it must not show in text or in
 * any attribute, the elements it must not hold, and for a decision support card the override reason chosen and what a
 * dismissal sends. A runner in each catalog mounts the component, applies each step its own way (a rerender, setProps, a
 * signal, an attribute), and calls `check`; the table and its checks are the same everywhere.
 *
 * Synthetic values only. Edit this file in shared/ and run bin/sync-shared-modules; never edit a package's copy.
 */

export type ClinicalComponent = "observation-view" | "record-list" | "decision-support-card";

/** An entry a record list is given as a child: an `<li>` with this text, withdrawn when `state` says so. */
export interface ListEntry {
    text: string;
    state?: "entered-in-error";
}

export interface Step {
    props: Record<string, unknown>;
    /** Record-list children, rendered as `<li class="record-list-entry">`. */
    entries?: ListEntry[];
    /** Done after the props are applied: choose an override reason, or press dismiss. */
    act?: { choose: string } | { dismiss: true };
    expect: {
        shows?: string[];
        hides?: string[];
        /** Selectors that must match nothing. */
        absent?: string[];
        /** The override reason select's value. */
        chosen?: string;
        /** What the last dismissal sent: a reason code, or null when it was refused and nothing was sent. */
        dismissed?: string | null;
    };
}

export interface Transition {
    id: string;
    /** The rules it proves, from spec/healthcare-ui/requirements.md. */
    rules: string[];
    /** The audit finding it began with (tasks.md P50-T1 to T4). */
    finding: string;
    component: ClinicalComponent;
    title: string;
    steps: Step[];
}

const potassium = {
    label: "Potassium",
    value: "7.1",
    unit: "mmol/L",
    interpretation: "HH",
    flagLabel: "Critical",
    range: "3.5–5.3",
    meterValue: 7.1,
    meterMin: 2,
    meterMax: 8,
    status: "final",
};
const noPotassium = {
    hides: ["7.1", "Critical", "3.5", "mmol"],
    absent: ["meter", "del", "[data-interpretation]"],
};
const reasons = [
    { code: "reason-a", display: "Allergy checked with the patient" },
    { code: "reason-b", display: "Not relevant to this patient" },
];
const card = {
    cardId: "patient-1/card-1",
    summary: "Penicillin allergy recorded",
    indicator: "critical",
    indicatorLabel: "Critical",
    sourceLabel: "Allergy service",
    dismissLabel: "Dismiss",
    overrideReasons: reasons,
    overrideReasonLabel: "Reason for dismissing",
};
const allergies = {
    statusLabel: "None known",
    conflictLabel: "Conflicting record: check the allergies",
};
// Blank words: empty, spaces, a no-break space and a zero-width space (HC-C14).
const BLANK = ["", "   ", "\u{a0}", "\u{200b}"];

export const TRANSITIONS: Transition[] = [
    {
        id: "HC-T1",
        rules: ["HC-C16", "HC-C12"],
        finding: "P50-T1",
        component: "observation-view",
        title: "a result shown, then masked, then permitted again",
        steps: [
            { props: potassium, expect: { shows: ["Potassium", "7.1", "Critical"] } },
            {
                props: { ...potassium, status: "masked", statusLabel: "Withheld" },
                expect: { shows: ["Potassium", "Withheld"], ...noPotassium },
            },
            { props: potassium, expect: { shows: ["7.1", "Critical"], hides: ["Withheld"] } },
        ],
    },
    {
        id: "HC-T2",
        rules: ["HC-C16", "HC-C13"],
        finding: "P50-T1",
        component: "observation-view",
        title: "a result shown, then entered in error",
        steps: [
            { props: potassium, expect: { shows: ["7.1"] } },
            {
                props: {
                    ...potassium,
                    status: "entered-in-error",
                    statusLabel: "Entered in error",
                },
                expect: { shows: ["Entered in error"], ...noPotassium },
            },
        ],
    },
    {
        id: "HC-T3",
        rules: ["HC-C16"],
        finding: "P50-T1",
        component: "observation-view",
        title: "a preliminary result corrected, then final",
        steps: [
            {
                props: {
                    label: "Sodium",
                    value: "150",
                    unit: "mmol/L",
                    status: "preliminary",
                    statusLabel: "Preliminary",
                },
                expect: { shows: ["150", "Preliminary"] },
            },
            {
                props: {
                    label: "Sodium",
                    value: "140",
                    unit: "mmol/L",
                    status: "corrected",
                    statusLabel: "Corrected",
                    previousValue: "150",
                    previousLabel: "Was",
                },
                expect: { shows: ["140", "Corrected", "150"], hides: ["Preliminary"] },
            },
            {
                props: { label: "Sodium", value: "140", unit: "mmol/L", status: "final" },
                expect: { shows: ["140"], hides: ["150", "Corrected", "Was"] },
            },
        ],
    },
    {
        id: "HC-T4",
        rules: ["HC-C16"],
        finding: "P50-T1",
        component: "observation-view",
        title: "one patient's result replaced by another's",
        steps: [
            { props: potassium, expect: { shows: ["Potassium", "7.1"] } },
            {
                props: { label: "Glucose", value: "5.2", unit: "mmol/L", status: "final" },
                expect: {
                    shows: ["Glucose", "5.2"],
                    hides: ["Potassium", "7.1", "Critical", "3.5"],
                    absent: noPotassium.absent,
                },
            },
        ],
    },
    {
        id: "HC-T5",
        rules: ["HC-C14"],
        finding: "P50-T4",
        component: "observation-view",
        title: "a preliminary result whose words go blank and come back",
        steps: ["Preliminary", ...BLANK, "Preliminary"].map((statusLabel) => ({
            props: {
                label: "Sodium",
                value: "150",
                unit: "mmol/L",
                status: "preliminary",
                statusLabel,
            },
            expect:
                statusLabel === "Preliminary"
                    ? { shows: ["150", "Preliminary"] }
                    : { shows: ["Sodium"], hides: ["150", "Preliminary"] },
        })),
    },
    {
        id: "HC-T6",
        rules: ["HC-C17"],
        finding: "P50-T2",
        component: "record-list",
        title: "a list with an entry that is then said to have none known, unavailable, and known again",
        steps: [
            {
                props: { status: "known", ...allergies, statusLabel: "Allergies recorded" },
                entries: [{ text: "Penicillin" }],
                expect: { shows: ["Penicillin"] },
            },
            {
                props: { status: "none-known", ...allergies },
                entries: [{ text: "Penicillin" }],
                expect: {
                    shows: ["Penicillin", "Conflicting record: check the allergies"],
                    hides: ["None known"],
                },
            },
            {
                props: { status: "unavailable", ...allergies, statusLabel: "Could not be loaded" },
                entries: [{ text: "Penicillin" }],
                expect: { shows: ["Penicillin"], hides: ["None known"] },
            },
            {
                props: { status: "known", ...allergies, statusLabel: "Allergies recorded" },
                entries: [{ text: "Penicillin" }],
                expect: { shows: ["Penicillin"], hides: ["None known", "Conflicting record"] },
            },
        ],
    },
    {
        id: "HC-T7",
        rules: ["HC-C17"],
        finding: "P50-T2",
        component: "record-list",
        title: "one patient's entry, then another patient with none known, then an entry entered in error",
        steps: [
            {
                props: { status: "known", ...allergies, statusLabel: "Allergies recorded" },
                entries: [{ text: "Penicillin" }],
                expect: { shows: ["Penicillin"] },
            },
            {
                props: { status: "none-known", ...allergies },
                entries: [],
                expect: { shows: ["None known"], hides: ["Penicillin", "Conflicting record"] },
            },
            {
                props: { status: "none-known", ...allergies },
                entries: [{ text: "Latex", state: "entered-in-error" }],
                expect: { shows: ["None known", "Latex"], hides: ["Conflicting record"] },
            },
        ],
    },
    {
        id: "HC-T8",
        rules: ["HC-C15"],
        finding: "P50-T3",
        component: "decision-support-card",
        title: "a reason chosen, then a new card: the reason is cleared and a dismissal is refused",
        steps: [
            { props: card, act: { choose: "reason-a" }, expect: { chosen: "reason-a" } },
            {
                props: { ...card, cardId: "patient-2/card-1", summary: "Renal dose check" },
                act: { dismiss: true },
                expect: { chosen: "", dismissed: null, hides: ["Penicillin allergy recorded"] },
            },
        ],
    },
    {
        id: "HC-T9",
        rules: ["HC-C15"],
        finding: "P50-T3",
        component: "decision-support-card",
        title: "a reason chosen, then no longer offered",
        steps: [
            { props: card, act: { choose: "reason-a" }, expect: { chosen: "reason-a" } },
            {
                props: { ...card, overrideReasons: [reasons[1]] },
                act: { dismiss: true },
                expect: { chosen: "", dismissed: null },
            },
        ],
    },
    {
        id: "HC-T10",
        rules: ["HC-C15"],
        finding: "P50-T3",
        component: "decision-support-card",
        title: "a reason chosen, then the same card's reasons given again: it is kept and sent",
        steps: [
            { props: card, act: { choose: "reason-a" }, expect: { chosen: "reason-a" } },
            {
                props: { ...card, overrideReasons: reasons.map((r) => ({ ...r })) },
                act: { dismiss: true },
                expect: { chosen: "reason-a", dismissed: "reason-a" },
            },
        ],
    },
];

/** The record-list children of a step, as HTML, for a runner that renders them from a string. */
export function entriesHtml(entries: ListEntry[] = []): string {
    return entries
        .map(
            (e) =>
                `<li class="record-list-entry"${e.state ? ` data-entry-state="${e.state}"` : ""}>${e.text}</li>`,
        )
        .join("");
}

/** Choose a reason or press dismiss, through the DOM, as a person would. */
export function act(root: Element, step: Step): void {
    if (!step.act) return;
    if ("choose" in step.act) {
        const select = root.querySelector("select");
        if (!select) throw new Error("no override reason select");
        select.value = step.act.choose;
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
        const label = String(step.props["dismissLabel"] ?? "");
        const button = [...root.querySelectorAll("button")].find(
            (b) => (b.textContent ?? "").trim() === label,
        );
        if (!button) throw new Error("no dismiss button");
        button.click();
    }
}

/**
 * What is wrong with the rendered output after a step: an empty list when it is as the table says. `root` holds everything the
 * component rendered (a custom element's host included); `dismissed` is every reason a dismissal has sent, in order, for a card.
 * `host` is a custom element whose attributes are its input: one holding exactly a value of this step's props is the
 * consumer's own, not something the component rendered.
 */
export function check(
    root: Element,
    step: Step,
    dismissed: (string | undefined)[] = [],
    host?: Element,
): string[] {
    const problems: string[] = [];
    const text = (root.textContent ?? "").replace(/\s+/g, " ");
    const given = new Set(
        Object.values(step.props).map((v) =>
            typeof v === "object" ? JSON.stringify(v) : String(v),
        ),
    );
    const attributes = [root, ...root.querySelectorAll("*")].flatMap((el) =>
        [...el.attributes].filter((a) => !(el === host && given.has(a.value))).map((a) => a.value),
    );
    for (const words of step.expect.shows ?? [])
        if (!text.includes(words)) problems.push(`does not show "${words}"`);
    for (const words of step.expect.hides ?? []) {
        if (text.includes(words)) problems.push(`shows "${words}"`);
        if (attributes.some((value) => value.includes(words)))
            problems.push(`keeps "${words}" in an attribute`);
    }
    for (const selector of step.expect.absent ?? [])
        if (root.querySelector(selector)) problems.push(`holds ${selector}`);
    if (step.expect.chosen !== undefined) {
        const value = root.querySelector("select")?.value ?? "";
        if (value !== step.expect.chosen)
            problems.push(`the reason chosen is "${value}", not "${step.expect.chosen}"`);
    }
    if (step.expect.dismissed !== undefined) {
        const sent =
            step.expect.dismissed === null
                ? dismissed.length === 0
                : dismissed[dismissed.length - 1] === step.expect.dismissed;
        if (!sent)
            problems.push(
                `a dismissal sent ${JSON.stringify(dismissed)}, not ${JSON.stringify(step.expect.dismissed)}`,
            );
    }
    return problems;
}
