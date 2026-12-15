// Expander and Collapsible from the Roadmaps integration (tasks.md P85-T7, findings 9 and 27): aria-controls only while the
// region is mounted, focus returned to the trigger when the region closes around it, focusOnOpen, and a snippet summary.
import { render } from "@testing-library/svelte";
import { createRawSnippet, flushSync } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import Collapsible from "./Collapsible/Collapsible.svelte";
import Expander from "./Expander/Expander.svelte";

const content = createRawSnippet(() => ({
    render: () => '<div><input aria-label="Name" /><button type="button">Done</button></div>',
}));

afterEach(() => {
    document.body.innerHTML = "";
});

describe("Expander (P85-T7)", () => {
    test("aria-controls names the region only while it is mounted", async () => {
        const { container, rerender } = render(Expander, {
            props: { label: "Details", children: content },
        });
        const button = container.querySelector("button")!;
        expect(button.hasAttribute("aria-controls")).toBe(false);
        await rerender({ expanded: true });
        const id = button.getAttribute("aria-controls")!;
        expect(document.getElementById(id)?.getAttribute("role")).toBe("region");
    });

    test("closing with focus inside the region returns focus to the trigger", async () => {
        const { container, rerender } = render(Expander, {
            target: document.body,
            props: { label: "Details", expanded: true, children: content },
        });
        container.querySelector<HTMLInputElement>("[role=region] input")!.focus();
        await rerender({ expanded: false });
        flushSync();
        expect(document.activeElement).toBe(container.querySelector(".expander > button"));
    });

    test("closing with focus elsewhere leaves it there", async () => {
        const outside = document.createElement("button");
        document.body.append(outside);
        const { rerender } = render(Expander, {
            props: { label: "Details", expanded: true, children: content },
        });
        outside.focus();
        await rerender({ expanded: false });
        flushSync();
        expect(document.activeElement).toBe(outside);
    });

    test("focusOnOpen moves focus to the first control on opening, never on the first render", async () => {
        const { container, rerender } = render(Expander, {
            target: document.body,
            props: { label: "Details", expanded: true, focusOnOpen: true, children: content },
        });
        flushSync();
        expect(document.activeElement).toBe(document.body);
        await rerender({ expanded: false });
        await rerender({ expanded: true });
        flushSync();
        expect(document.activeElement).toBe(container.querySelector("[role=region] input"));
    });

    test("without focusOnOpen, opening leaves focus where it was", async () => {
        const { container, rerender } = render(Expander, {
            target: document.body,
            props: { label: "Details", children: content },
        });
        const button = container.querySelector<HTMLButtonElement>(".expander > button")!;
        button.focus();
        await rerender({ expanded: true });
        flushSync();
        expect(document.activeElement).toBe(button);
    });
});

describe("Collapsible (P85-T7)", () => {
    test("a snippet summary renders inside <summary>", () => {
        const summary = createRawSnippet(() => ({
            render: () => '<span><h3>Clinic A</h3><span class="tag">Draft</span></span>',
        }));
        const { container } = render(Collapsible, { props: { summary, children: content } });
        expect(container.querySelector("summary h3")!.textContent).toBe("Clinic A");
        expect(container.querySelector("summary .tag")!.textContent).toBe("Draft");
    });

    test("a string summary still renders as text", () => {
        const { container } = render(Collapsible, {
            props: { summary: "More", children: content },
        });
        expect(container.querySelector("summary")!.textContent).toBe("More");
    });
});
