// The shared table of clinical state transitions (tasks.md P50-T6, shared/clinical-transitions.ts), run through React's own
// update: one mounted component, rerendered with each step's props (a prop the step does not name is left out).
import { act as flush, render } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, test, vi } from "vitest";

import { act, check, TRANSITIONS, type Step } from "../clinical-transitions";
import DecisionSupportCard from "./DecisionSupportCard";
import ObservationView from "./ObservationView";
import RecordList from "./RecordList";

const COMPONENTS = {
    "observation-view": ObservationView,
    "record-list": RecordList,
    "decision-support-card": DecisionSupportCard,
} as unknown as Record<string, ComponentType<Record<string, unknown>>>;

function element(component: string, step: Step, onDismiss: (reason?: string) => void) {
    const Subject = COMPONENTS[component];
    return (
        <Subject
            {...step.props}
            onDismiss={onDismiss}
        >
            {step.entries?.map((entry) => (
                <li
                    key={entry.text}
                    className="record-list-entry"
                    data-entry-state={entry.state}
                >
                    {entry.text}
                </li>
            ))}
        </Subject>
    );
}

describe("clinical transitions, React", () => {
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10, which prove HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17:
    // one test per transition of the shared table.
    test.each(TRANSITIONS.map((t) => [`${t.id} (${t.rules.join(", ")}): ${t.title}`, t] as const))(
        "%s",
        async (_name, transition) => {
            vi.spyOn(console, "warn").mockImplementation(() => {});
            const dismissed: (string | undefined)[] = [];
            const onDismiss = (reason?: string) => dismissed.push(reason);
            const [first] = transition.steps;
            const view = render(element(transition.component, first, onDismiss));
            const problems: string[] = [];
            for (const [index, step] of transition.steps.entries()) {
                if (index > 0) view.rerender(element(transition.component, step, onDismiss));
                await flush(async () => {});
                await flush(async () => act(view.container, step));
                problems.push(
                    ...check(view.container, step, dismissed).map((p) => `step ${index + 1}: ${p}`),
                );
            }
            expect(problems).toEqual([]);
        },
    );
});
