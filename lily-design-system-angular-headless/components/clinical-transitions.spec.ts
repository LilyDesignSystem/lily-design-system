// The shared table of clinical state transitions (tasks.md P50-T6, shared/clinical-transitions.ts), run through Angular's own
// update: one mounted component whose inputs are set by `ComponentRef.setInput` for each step (a prop the step does not name is
// set back to the input's default), and for a record list a host whose signal holds the step, so its projected entries change too.
import { Component, signal, type Type } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";

import { act, check, TRANSITIONS, type ListEntry, type Step } from "../clinical-transitions";
import { DecisionSupportCard } from "./DecisionSupportCard";
import { resetDevWarnings } from "./dev-warning";
import { ObservationView } from "./ObservationView";
import { RecordList } from "./RecordList";

// The record list's inputs the host binds; a step naming any other fails the test rather than being dropped.
const LIST_INPUTS = ["status", "statusLabel", "conflictLabel"];
const listProps = signal<Record<string, unknown>>({});
const listEntries = signal<ListEntry[]>([]);

@Component({
    standalone: true,
    imports: [RecordList],
    template: `<lily-record-list [status]="$any(props()['status'] ?? '')" [statusLabel]="$any(props()['statusLabel'] ?? '')" [conflictLabel]="$any(props()['conflictLabel'] ?? '')">@for (entry of entries(); track entry.text) {<li class="record-list-entry" [attr.data-entry-state]="entry.state ?? null">{{ entry.text }}</li>}</lily-record-list>`,
})
class RecordListHost {
    readonly props = listProps;
    readonly entries = listEntries;
}

const COMPONENTS: Record<string, Type<unknown>> = {
    "observation-view": ObservationView,
    "decision-support-card": DecisionSupportCard,
};

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
    fixture.detectChanges();
    // A record list reads its entries after render and watches them with a MutationObserver.
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
}

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("clinical transitions, Angular", () => {
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10, which prove HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17:
    // one test per transition of the shared table.
    test.each(TRANSITIONS.map((t) => [`${t.id} (${t.rules.join(", ")}): ${t.title}`, t] as const))(
        "%s",
        async (_name, transition) => {
            vi.spyOn(console, "warn").mockImplementation(() => {});
            const names = [...new Set(transition.steps.flatMap((step) => Object.keys(step.props)))];
            const dismissed: (string | undefined)[] = [];
            let fixture: ComponentFixture<unknown>;
            let apply: (step: Step) => void;
            if (transition.component === "record-list") {
                const unbound = names.filter((name) => !LIST_INPUTS.includes(name));
                if (unbound.length)
                    throw new Error(`the record list host does not bind ${unbound.join(", ")}`);
                apply = (step) => {
                    listProps.set(step.props);
                    listEntries.set(step.entries ?? []);
                };
                apply(transition.steps[0]);
                fixture = TestBed.createComponent<unknown>(RecordListHost);
            } else {
                fixture = TestBed.createComponent<unknown>(COMPONENTS[transition.component]);
                const instance = fixture.componentInstance as Record<string, unknown>;
                // Each input's own default, read before any is set: what a prop the step leaves out goes back to.
                const defaults = Object.fromEntries(
                    names.map((name) => {
                        const read = instance[name];
                        if (typeof read !== "function")
                            throw new Error(`${transition.component} has no input ${name}`);
                        return [name, (read as () => unknown)()];
                    }),
                );
                const card = instance["dismissed"] as
                    { subscribe(fn: (reason: string | undefined) => void): unknown } | undefined;
                card?.subscribe((reason) => dismissed.push(reason));
                apply = (step) => {
                    for (const name of names)
                        fixture.componentRef.setInput(
                            name,
                            name in step.props ? step.props[name] : defaults[name],
                        );
                };
            }
            const root = fixture.nativeElement as HTMLElement;
            const problems: string[] = [];
            for (const [index, step] of transition.steps.entries()) {
                apply(step);
                await settle(fixture);
                act(root, step);
                await settle(fixture);
                problems.push(
                    ...check(root, step, dismissed).map((p) => `step ${index + 1}: ${p}`),
                );
            }
            expect(problems).toEqual([]);
            fixture.destroy();
        },
    );
});
