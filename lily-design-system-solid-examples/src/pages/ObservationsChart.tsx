import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import {
    BackLink,
    Button,
    EarlyWarningScoreView,
    LineChart,
    ObservationView,
} from "@lilydesignsystem/solid-headless";

// Observations chart (spec/healthcare-ui item 9, P27-T9), ported from the SvelteKit reference as in the React app: a line chart of a
// vital sign with its data table as a sibling (the chart pattern), the latest value as an ObservationView with its flag in words,
// and the early warning score shown, not computed. The time axis is elapsed time over a fixed period (P61-T1), and a dictated
// reading is reviewed before it reaches the chart (P61-T3). e2e/observations-chart.spec.ts checks it.

// One list, as the host's own validated code supplies it: each reading with its interpretation, and the score for it. The headline,
// the chart, its description and the table are all read from it, so they cannot disagree.
type Reading = {
    time: string;
    rate: number;
    code: string;
    flag?: string;
    // A reading added on this page has no score until the host's validated code computes one.
    score?: number;
    band?: string;
    bandWords?: string;
    escalation?: string;
};
const all: Reading[] = [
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

// The time axis is elapsed time (GTAB-085, spec/lessons/giussepe198/common-user-interface; P61-T1): an hour is the same width
// anywhere on it, so readings taken at uneven intervals keep their real gaps. The displayed period is fixed, 06:00 to 22:00, so
// revealing a later reading never moves the ones already plotted.
const minutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};
const periodStart = minutes("06:00");
const periodEnd = minutes("22:00");
const timeToX = (time: string) =>
    20 + ((minutes(time) - periodStart) / (periodEnd - periodStart)) * 180;
// 5 to 55 breaths/min fills the height, so a dictated 50 is plotted, not drawn off the chart.
const rateToY = (rate: number) => 100 - (rate - 5) * 1.8;

// Reviewing a dictated reading (P61-T3). A scripted transcript stands in for the recogniser: it heard "fifteen" or "fifty", so both
// are offered and neither is chosen. Choosing fills the field, which the person can correct; nothing changes on the chart until
// Confirm, which adds exactly one reading with the reviewed value and its unit. Cancel discards the draft. All input is synthetic.
const DICTATED_AT = "19:00";
const CANDIDATES = ["15", "50"];

export default function ObservationsChart(): JSX.Element {
    const [shown, setShown] = createSignal(5);
    // A dictated reading the person confirmed. Nothing reaches this list before Confirm.
    const [added, setAdded] = createSignal<Reading[]>([]);
    const readings = () =>
        [...all.slice(0, shown()), ...added()].sort((a, b) => minutes(a.time) - minutes(b.time));
    const first = () => readings()[0];
    const latest = () => readings()[readings().length - 1];
    const points = () =>
        readings()
            .map((r) => `${timeToX(r.time)},${rateToY(r.rate)}`)
            .join(" ");

    const [draft, setDraft] = createSignal("");
    const [draftError, setDraftError] = createSignal("");
    const [dictationStatus, setDictationStatus] = createSignal("");
    let rateInput: HTMLInputElement | undefined;
    const reviewed = () => (/^\d{1,3}$/.test(draft().trim()) ? Number(draft().trim()) : undefined);

    function choose(value: string) {
        setDraft(value);
        setDraftError("");
    }

    function cancelDictation() {
        setDraft("");
        setDraftError("");
        setDictationStatus("Dictated reading discarded; the chart is unchanged");
    }

    function confirmDictation() {
        const value = reviewed();
        if (value === undefined || value < 1) {
            setDraftError(
                "Choose what was said, or type the rate as a whole number of breaths per minute",
            );
            setDictationStatus("");
            setTimeout(() => rateInput?.focus());
            return;
        }
        const high = value > 20;
        const low = value < 12;
        setAdded((list) => [
            ...list,
            {
                time: DICTATED_AT,
                rate: value,
                code: high ? "H" : low ? "L" : "N",
                flag: high ? "High" : low ? "Low" : undefined,
            },
        ]);
        setDictationStatus(`Added ${value} breaths/min at ${DICTATED_AT}`);
        setDraft("");
        setDraftError("");
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Observations chart</h1>
            <p>
                Respiration rate for an invented patient on 14 November 2026, with the latest
                reading and the early warning score your own validated code computed.
            </p>

            <p>
                Latest, <time datetime={latest().time}>{latest().time}</time>:{" "}
                <ObservationView
                    label="Respiration rate"
                    value={String(latest().rate)}
                    unit="breaths/min"
                    interpretation={latest().code}
                    flagLabel={latest().flag}
                    range="12–20"
                />
            </p>
            <p>
                <Show
                    when={latest().score !== undefined && latest().band && latest().bandWords}
                    fallback={
                        <span class="observations-chart-unscored">
                            NEWS2: not yet scored for the {latest().time} reading
                        </span>
                    }
                >
                    <EarlyWarningScoreView
                        system="NEWS2"
                        score={latest().score!}
                        band={latest().band}
                        bandLabel={latest().bandWords}
                        escalation={latest().escalation}
                    />
                </Show>
            </p>

            <p>
                <Button
                    type="button"
                    disabled={shown() === all.length}
                    onClick={() => setShown(all.length)}
                >
                    Show the 22:00 reading
                </Button>
            </p>

            <LineChart
                label={`Respiration rate, ${first().rate} breaths per minute at ${first().time}, ${latest().rate} at ${latest().time}`}
                dataTable={
                    <table>
                        <caption>Respiration rate, breaths per minute</caption>
                        <thead>
                            <tr>
                                <th scope="col">Time</th>
                                <th scope="col">Rate</th>
                                <th scope="col">Flag</th>
                            </tr>
                        </thead>
                        <tbody>
                            <For each={readings()}>
                                {(r) => (
                                    <tr>
                                        <th scope="row">
                                            <time datetime={r.time}>{r.time}</time>
                                        </th>
                                        <td>{r.rate}</td>
                                        <td>{r.flag ?? "None"}</td>
                                    </tr>
                                )}
                            </For>
                        </tbody>
                    </table>
                }
            >
                <svg
                    viewBox="0 0 220 110"
                    width="100%"
                    aria-hidden="true"
                >
                    <polyline
                        points={points()}
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                    />
                    <For each={readings()}>
                        {(r) => (
                            <circle
                                cx={timeToX(r.time)}
                                cy={rateToY(r.rate)}
                                r="2.5"
                                fill="currentColor"
                                data-time={r.time}
                            />
                        )}
                    </For>
                </svg>
            </LineChart>

            <h2 id="dictated-heading">A dictated reading to review</h2>
            <section
                class="dictated-reading"
                aria-labelledby="dictated-heading"
            >
                <p>
                    Dictated at <time datetime={DICTATED_AT}>{DICTATED_AT}</time> (a scripted,
                    invented transcript):
                </p>
                <blockquote class="dictated-reading-transcript">
                    <p>“Respiration rate fifteen… fifty, breaths per minute.”</p>
                </blockquote>
                <fieldset class="radio-group">
                    <legend>Which rate was said?</legend>
                    <For each={CANDIDATES}>
                        {(value) => (
                            <label>
                                <input
                                    type="radio"
                                    name="dictated-candidate"
                                    value={value}
                                    checked={draft() === value}
                                    defaultChecked={draft() === value}
                                    onChange={() => choose(value)}
                                />{" "}
                                {value} breaths/min
                            </label>
                        )}
                    </For>
                </fieldset>
                <p>
                    <label for="dictated-rate">Rate to add, breaths/min</label>
                    <Show when={draftError()}>
                        <span
                            id="dictated-rate-error"
                            class="error-message"
                        >
                            {draftError()}
                        </span>
                    </Show>
                    <input
                        id="dictated-rate"
                        class="text-input"
                        inputmode="numeric"
                        autocomplete="off"
                        ref={(el) => (rateInput = el)}
                        value={draft()}
                        defaultValue={draft()}
                        onInput={(e) => setDraft(e.currentTarget.value)}
                        aria-invalid={draftError() ? "true" : undefined}
                        aria-describedby={draftError() ? "dictated-rate-error" : undefined}
                    />
                </p>
                <p>
                    <button
                        type="button"
                        class="button"
                        onClick={confirmDictation}
                    >
                        {reviewed() === undefined
                            ? "Confirm the reading"
                            : `Confirm ${reviewed()} breaths/min at ${DICTATED_AT}`}
                    </button>{" "}
                    <button
                        type="button"
                        class="button"
                        onClick={cancelDictation}
                    >
                        Cancel
                    </button>
                </p>
                <p
                    class="dictated-reading-status"
                    role="status"
                >
                    {dictationStatus()}
                </p>
            </section>

            <h2>A corrected result</h2>
            <p>
                Who follows up a corrected result is the service's decision; the page shows what the
                service supplies. Seeing, acknowledging and finishing the follow-up are three
                different things.
            </p>
            <section
                class="corrected-result"
                aria-label="Corrected potassium result"
            >
                <p>
                    <ObservationView
                        label="Potassium"
                        value="4.8"
                        unit="mmol/L"
                        range="3.5–5.3"
                        interpretation="N"
                        status="corrected"
                        statusLabel="Corrected 14 Nov 2026, 16:40"
                        previousValue="6.1"
                        previousLabel="was 6.1 until 16:40"
                    />
                </p>
                <dl>
                    <div>
                        <dt>Sample collected</dt>
                        <dd>
                            <time datetime="2026-11-14T09:15">14 Nov 2026, 09:15</time>
                        </dd>
                    </div>
                    <div>
                        <dt>Amended</dt>
                        <dd>
                            <time datetime="2026-11-14T16:40">14 Nov 2026, 16:40</time>
                        </dd>
                    </div>
                    <div>
                        <dt>Responsible for follow-up</dt>
                        <dd>Ward 4B medical team (invented)</dd>
                    </div>
                    <div>
                        <dt>Seen</dt>
                        <dd>Yes, 14 Nov 2026, 16:52</dd>
                    </div>
                    <div>
                        <dt>Acknowledged</dt>
                        <dd>No</dd>
                    </div>
                    <div>
                        <dt>Follow-up</dt>
                        <dd>Not completed: review of the earlier treatment is open</dd>
                    </div>
                </dl>
            </section>
        </main>
    );
}
