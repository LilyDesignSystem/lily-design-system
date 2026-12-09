// The shared table of clinical state transitions (tasks.md P50-T6, shared/clinical-transitions.ts), run through Vue's own
// update: one mounted component whose props and default slot follow a reactive step (a prop the step does not name is left out).
import { render } from "@testing-library/vue";
import { defineComponent, h, nextTick, shallowRef, type Component } from "vue";
import { describe, expect, test, vi } from "vitest";

import { act, check, TRANSITIONS, type Step } from "../clinical-transitions";
import DecisionSupportCard from "./DecisionSupportCard.vue";
import ObservationView from "./ObservationView.vue";
import RecordList from "./RecordList.vue";

const COMPONENTS: Record<string, Component> = {
    "observation-view": ObservationView,
    "record-list": RecordList,
    "decision-support-card": DecisionSupportCard,
};

describe("clinical transitions, Vue", () => {
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10, which prove HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17:
    // one test per transition of the shared table.
    test.each(TRANSITIONS.map((t) => [`${t.id} (${t.rules.join(", ")}): ${t.title}`, t] as const))(
        "%s",
        async (_name, transition) => {
            vi.spyOn(console, "warn").mockImplementation(() => {});
            const dismissed: (string | undefined)[] = [];
            const current = shallowRef<Step>(transition.steps[0]);
            const Host = defineComponent({
                setup: () => () =>
                    h(
                        COMPONENTS[transition.component],
                        {
                            ...current.value.props,
                            onDismiss: (reason?: string) => dismissed.push(reason),
                        },
                        () =>
                            (current.value.entries ?? []).map((entry) =>
                                h(
                                    "li",
                                    {
                                        key: entry.text,
                                        class: "record-list-entry",
                                        "data-entry-state": entry.state,
                                    },
                                    entry.text,
                                ),
                            ),
                    ),
            });
            const view = render(Host);
            const problems: string[] = [];
            for (const [index, step] of transition.steps.entries()) {
                current.value = step;
                await nextTick();
                await nextTick();
                act(view.container, step);
                await nextTick();
                problems.push(
                    ...check(view.container, step, dismissed).map((p) => `step ${index + 1}: ${p}`),
                );
            }
            expect(problems).toEqual([]);
        },
    );
});
