import { fireEvent, render, screen } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import Host from "./GridNavigation.test.svelte";

for (const kind of [
    "calendar",
    "day",
    "week",
    "month",
    "year",
    "data",
    "gantt",
    "kanban",
] as const) {
    test(`${kind} grid lets cell and table handlers reserve a key before moving focus`, async () => {
        const reserve = vi.fn();
        const onkeydown = vi.fn();
        const { rerender } = render(Host, { props: { kind, reserve, onkeydown } });
        const [first, second, third] = screen.getAllByRole("gridcell");
        first.focus();
        reserve.mockImplementationOnce((event: KeyboardEvent) => event.preventDefault());
        await fireEvent.keyDown(first, { key: "ArrowRight" });
        expect(reserve).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(first);
        onkeydown.mockImplementationOnce((event: KeyboardEvent) => event.preventDefault());
        await fireEvent.keyDown(first, { key: "ArrowRight" });
        expect(document.activeElement).toBe(first);
        await rerender({ onkeydown: undefined, reserve: undefined });
        await fireEvent.keyDown(first, { key: "ArrowRight" });
        expect(document.activeElement).toBe(second);
        expect([first.tabIndex, second.tabIndex, third.tabIndex]).toEqual([-1, 0, -1]);
        expect(first.getAttribute("aria-selected")).toBe(
            ["data", "gantt", "kanban"].includes(kind) ? null : "true",
        );
        expect(second.hasAttribute("aria-selected")).toBe(false);
    });
    test(`${kind} grid hands navigation to a consumer and takes it back without a remount`, async () => {
        const { rerender } = render(Host, { props: { kind } });
        const [first, second] = screen.getAllByRole("gridcell");
        first.focus();
        await rerender({ owner: true });
        expect(await fireEvent.keyDown(first, { key: "ArrowRight" })).toBe(true);
        expect(document.activeElement).toBe(first);
        await rerender({ owner: false });
        expect(await fireEvent.keyDown(first, { key: "ArrowRight" })).toBe(false);
        expect(document.activeElement).toBe(second);
    });

    test(`${kind} grid skips a cell hidden by an update and keeps the focusable cells in order`, async () => {
        const { rerender } = render(Host, { props: { kind } });
        const [first, second, third] = screen.getAllByRole("gridcell");
        first.focus();
        await rerender({ hideSecond: true });
        await fireEvent.keyDown(first, { key: "ArrowRight" });
        expect(document.activeElement).toBe(third);
        expect(second.tabIndex).toBe(-1);
        await rerender({ hideSecond: false });
        await fireEvent.keyDown(third, { key: "ArrowLeft" });
        expect(document.activeElement).toBe(second);
    });
}
