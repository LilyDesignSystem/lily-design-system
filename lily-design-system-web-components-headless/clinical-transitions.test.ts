// The shared table of clinical state transitions (tasks.md P50-T6, shared/clinical-transitions.ts), run through the custom
// elements' own update: each step sets the host's attributes (a list or object as JSON) and removes those it no longer names.
import { afterEach, describe, expect, test } from "vitest";

import { act, check, entriesHtml, TRANSITIONS, type Step } from "./clinical-transitions.js";
import "./index.js";

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function apply(host: HTMLElement, step: Step, names: Set<string>): void {
    for (const name of names) if (!(name in step.props)) host.removeAttribute(kebab(name));
    for (const [name, value] of Object.entries(step.props)) {
        host.setAttribute(
            kebab(name),
            typeof value === "object" ? JSON.stringify(value) : String(value),
        );
    }
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("clinical transitions, Web Components", () => {
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10, which prove HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17:
    // one test per transition of the shared table.
    test.each(TRANSITIONS.map((t) => [`${t.id} (${t.rules.join(", ")}): ${t.title}`, t] as const))(
        "%s",
        async (_name, transition) => {
            const names = new Set(transition.steps.flatMap((step) => Object.keys(step.props)));
            const box = document.createElement("div");
            const host = document.createElement(`lily-${transition.component}`);
            const dismissed: (string | undefined)[] = [];
            host.addEventListener("dismiss", (event) =>
                dismissed.push((event as CustomEvent).detail?.reason),
            );
            const [first] = transition.steps;
            apply(host, first, names);
            host.innerHTML = entriesHtml(first.entries);
            document.body.append(box);
            box.append(host);
            const problems: string[] = [];
            for (const [index, step] of transition.steps.entries()) {
                if (index > 0) {
                    apply(host, step, names);
                    if (step.entries) {
                        const list = host.querySelector("ul") as HTMLElement;
                        for (const old of list.querySelectorAll(":scope > .record-list-entry"))
                            old.remove();
                        list.insertAdjacentHTML("beforeend", entriesHtml(step.entries));
                    }
                }
                await settle();
                act(box, step);
                await settle();
                problems.push(
                    ...check(box, step, dismissed, host).map((p) => `step ${index + 1}: ${p}`),
                );
            }
            expect(problems).toEqual([]);
        },
    );
});
