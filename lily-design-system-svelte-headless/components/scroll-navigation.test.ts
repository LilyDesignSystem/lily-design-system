import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { expect, test, vi } from "vitest";
import Tour from "./Tour/Tour.svelte";
import TourList from "./TourList/TourList.svelte";
import TourListItem from "./TourListItem/TourListItem.svelte";
import ScrollBar from "./ScrollBar/ScrollBar.svelte";
import HorizontalScroller from "./HorizontalScroller/HorizontalScroller.svelte";
import Splitter from "./Splitter/Splitter.svelte";
import SplitView from "./SplitView/SplitView.svelte";

const children = createRawSnippet(() => ({ render: () => "<button>Step</button>" }));
for (const [name, Subject] of Object.entries({ Tour, TourList })) {
    test(name + " ignores held, composing and cancelled Escape keys", async () => {
        let cancel = true;
        const { container } = render<typeof Subject>(Subject, {
            label: "Setup",
            active: true,
            children,
            onkeydown: (e: KeyboardEvent) => {
                if (cancel) e.preventDefault();
            },
        });
        const step = container.querySelector("button")!;
        await fireEvent.keyDown(step, { key: "Escape" });
        cancel = false;
        for (const extra of [{ repeat: true }, { isComposing: true }, { keyCode: 229 }])
            await fireEvent.keyDown(step, { key: "Escape", ...extra });
        expect(container.contains(step)).toBe(true);
        await fireEvent.keyDown(step, { key: "Escape" });
        expect(container.contains(step)).toBe(false);
    });
}
test("a tour can veto dismissal without losing its step list", async () => {
    const { container } = render(Tour, {
        label: "Setup",
        active: true,
        children: createRawSnippet(() => ({ render: () => "<p>Setup</p>" })),
        onkeydown: (e) => e.preventDefault(),
    });
    const dialog = container.querySelector("[role=dialog]")!;
    const list = render(TourList, {
        target: dialog,
        props: { label: "Steps", active: true, children },
    });
    await fireEvent.keyDown(list.getByRole("button"), { key: "Escape" });
    expect(dialog.querySelector("ol")).toBeTruthy();
});
test("tour translations can repeat tokens and insert labels literally", () => {
    const { container } = render(TourListItem, {
        label: "$& {step}",
        stepNumber: 2,
        totalSteps: 5,
        current: true,
        stepTemplate: "{step}/{total} {label} {label} ({step})",
        children,
    });
    expect(container.querySelector("li")!.getAttribute("aria-label")).toBe(
        "2/5 $& {step} $& {step} (2)",
    );
});
test("a scroll bar keeps its current value inside its exposed bounds", async () => {
    const { getByRole, rerender } = render(ScrollBar, {
        label: "Cards",
        min: 5,
        max: 1,
        value: 42,
        children,
    });
    const bar = getByRole("scrollbar");
    expect(bar.getAttribute("aria-valuemax")).toBe("5");
    expect(bar.getAttribute("aria-valuenow")).toBe("5");
    await rerender({ max: 20, value: NaN });
    expect(bar.getAttribute("aria-valuenow")).toBe("5");
    await fireEvent.keyDown(bar, { key: "ArrowDown" });
    expect(bar.getAttribute("aria-valuenow")).toBe("6");
});
test("nested controls keep their arrow keys inside a scroll bar", async () => {
    const { getByRole } = render(ScrollBar, { label: "Cards", value: 8, children });
    const bar = getByRole("scrollbar");
    await fireEvent.keyDown(getByRole("button"), { key: "ArrowDown" });
    await fireEvent.keyDown(bar, { key: "ArrowDown", isComposing: true });
    expect(bar.getAttribute("aria-valuenow")).toBe("8");
});
test("horizontal scrolling respects child controls and keyboard composition", async () => {
    const { getByRole } = render(HorizontalScroller, { label: "Cards", children, step: 23 });
    const region = getByRole("region");
    region.scrollBy = vi.fn();
    await fireEvent.keyDown(getByRole("button"), { key: "ArrowRight" });
    await fireEvent.keyDown(region, { key: "ArrowRight", keyCode: 229 });
    expect(region.scrollBy).not.toHaveBeenCalled();
    await fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(region.scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 23 }));
});
test("splitters honor cancelled arrows and updated step sizes", async () => {
    const onChange = vi.fn();
    const { getByRole, rerender } = render(Splitter, {
        label: "Sidebar",
        value: 32,
        onChange,
        onkeydown: (e) => e.preventDefault(),
    });
    const separator = getByRole("separator");
    await fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
    await rerender({ step: 8, onkeydown: undefined });
    await fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(40);
    expect(separator.getAttribute("aria-valuenow")).toBe("40");
});
test("split view keeps its divider linked to its pane across external updates", async () => {
    const { getByRole, container, rerender } = render(SplitView, {
        label: "Sidebar",
        primary: children,
        secondary: children,
        splitPercent: 102,
    });
    const separator = getByRole("separator");
    const pane = container.querySelector(".split-view-primary")!;
    expect(pane.id).toBeTruthy();
    expect(separator.getAttribute("aria-controls")).toBe(pane.id);
    expect(separator.getAttribute("aria-valuenow")).toBe("100");
    await rerender({ splitPercent: -17 });
    expect(separator.getAttribute("aria-valuenow")).toBe("0");
    expect(separator.getAttribute("aria-controls")).toBe(pane.id);
});
