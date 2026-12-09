// The shared table of clinical state transitions (tasks.md P50-T6, shared/clinical-transitions.ts), run through Solid's own
// update: one mounted component whose props and children follow a signal holding the step (a prop it does not name is left out).
import { render } from "@solidjs/testing-library";
import { Dynamic } from "@solidjs/web";
import { createSignal, flush, For, type Component } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import { act, check, TRANSITIONS, type Step } from "../clinical-transitions";
import DecisionSupportCard from "./DecisionSupportCard";
import ObservationView from "./ObservationView";
import RecordList from "./RecordList";

const COMPONENTS = {
    "observation-view": ObservationView,
    "record-list": RecordList,
    "decision-support-card": DecisionSupportCard,
} as unknown as Record<string, Component<Record<string, unknown>>>;

// Solid 2 batches a signal's writes until flush; a timer lets effects that read the page (a record list's entries) run.
const settle = async () => {
    flush();
    await new Promise((resolve) => setTimeout(resolve, 0));
    flush();
};

describe("clinical transitions, Solid", () => {
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10, which prove HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17:
    // one test per transition of the shared table.
    test.each(TRANSITIONS.map((t) => [`${t.id} (${t.rules.join(", ")}): ${t.title}`, t] as const))(
        "%s",
        async (_name, transition) => {
            vi.spyOn(console, "warn").mockImplementation(() => {});
            const dismissed: (string | undefined)[] = [];
            const [step, setStep] = createSignal<Step>(transition.steps[0]);
            const view = render(() => (
                <Dynamic
                    component={COMPONENTS[transition.component]}
                    {...step().props}
                    onDismiss={(reason?: string) => dismissed.push(reason)}
                >
                    <For each={step().entries ?? []}>
                        {(entry) => (
                            <li
                                class="record-list-entry"
                                data-entry-state={entry.state}
                            >
                                {entry.text}
                            </li>
                        )}
                    </For>
                </Dynamic>
            ));
            const problems: string[] = [];
            for (const [index, next] of transition.steps.entries()) {
                setStep(next);
                await settle();
                act(view.container, next);
                await settle();
                problems.push(
                    ...check(view.container, next, dismissed).map((p) => `step ${index + 1}: ${p}`),
                );
            }
            expect(problems).toEqual([]);
        },
    );
});
