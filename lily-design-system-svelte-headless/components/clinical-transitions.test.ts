// The shared table of clinical state transitions (tasks.md P50-T6, shared/clinical-transitions.ts), run through Svelte's own
// update: one mounted component, its props replaced by each step's (a prop the step does not name is set to undefined).
import { render } from "@testing-library/svelte";
import { createRawSnippet, tick, type Component } from "svelte";
import { describe, expect, test, vi } from "vitest";

import { act, check, entriesHtml, TRANSITIONS, type Step } from "../clinical-transitions";
import DecisionSupportCard from "./DecisionSupportCard/DecisionSupportCard.svelte";
import ObservationView from "./ObservationView/ObservationView.svelte";
import RecordList from "./RecordList/RecordList.svelte";

const COMPONENTS = {
    "observation-view": ObservationView,
    "record-list": RecordList,
    "decision-support-card": DecisionSupportCard,
} as unknown as Record<string, Component<Record<string, unknown>>>;

function props(
    step: Step,
    names: Set<string>,
    onDismiss: (reason?: string) => void,
): Record<string, unknown> {
    const all: Record<string, unknown> = Object.fromEntries(
        [...names].map((name) => [name, undefined]),
    );
    Object.assign(all, step.props, { onDismiss });
    // createRawSnippet renders one element: the table gives a list at most one entry.
    all.children = step.entries?.length
        ? createRawSnippet(() => ({ render: () => entriesHtml(step.entries) }))
        : undefined;
    return all;
}

describe("clinical transitions, Svelte", () => {
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10, which prove HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17:
    // one test per transition of the shared table.
    test.each(TRANSITIONS.map((t) => [`${t.id} (${t.rules.join(", ")}): ${t.title}`, t] as const))(
        "%s",
        async (_name, transition) => {
            vi.spyOn(console, "warn").mockImplementation(() => {});
            const names = new Set(transition.steps.flatMap((step) => Object.keys(step.props)));
            const dismissed: (string | undefined)[] = [];
            const onDismiss = (reason?: string) => dismissed.push(reason);
            const [first] = transition.steps;
            const view = render(COMPONENTS[transition.component], {
                props: props(first, names, onDismiss),
            });
            const problems: string[] = [];
            for (const [index, step] of transition.steps.entries()) {
                if (index > 0) await view.rerender(props(step, names, onDismiss));
                await tick();
                act(view.container, step);
                await tick();
                problems.push(
                    ...check(view.container, step, dismissed).map((p) => `step ${index + 1}: ${p}`),
                );
            }
            expect(problems).toEqual([]);
        },
    );
});
