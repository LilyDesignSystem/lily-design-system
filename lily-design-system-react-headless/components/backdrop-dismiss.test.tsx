// closeOnBackdrop on Dialog and Drawer, as Svelte's (tasks.md P85-T16): off by default, and a press and its click must both
// land outside the box. jsdom has no layout, so the box is given here; browser-tests/backdrop-dismiss.browser.tsx uses the
// real backdrop.
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import Dialog from "./Dialog";
import Drawer from "./Drawer";

const inside = { clientX: 50, clientY: 50 };
const outside = [
    { clientX: 5, clientY: 50 },
    { clientX: 150, clientY: 50 },
    { clientX: 50, clientY: 5 },
    { clientX: 50, clientY: 150 },
];

describe.each([
    ["Dialog", Dialog],
    ["Drawer", Drawer],
])("%s closeOnBackdrop", (_name, Panel) => {
    function setup(props: Record<string, unknown> = {}) {
        const onChange = vi.fn();
        render(
            <Panel
                label="Filters"
                open
                onChange={onChange}
                {...props}
            >
                <p>Text</p>
            </Panel>,
        );
        const dialog = document.querySelector("dialog")!;
        dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
        const click = (from: object, to: object, target: Element = dialog) => {
            fireEvent.pointerDown(target, from);
            fireEvent.click(target, to);
        };
        return { click, dialog, onChange };
    }

    test.each(outside)("a press and click outside the box close it (%o)", (point) => {
        const { click, onChange } = setup({ closeOnBackdrop: true });
        click(point, point);
        expect(onChange.mock.calls).toEqual([[false]]);
        expect(document.querySelector("dialog")).toBeNull();
    });

    test("it is off by default", () => {
        const { click, onChange } = setup();
        click(outside[0], outside[0]);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("a click inside, or a selection dragged across the edge either way, leaves it open", () => {
        const { click, dialog, onChange } = setup({ closeOnBackdrop: true });
        click(inside, inside);
        click(inside, outside[0]);
        click(outside[0], inside);
        // A child can be drawn outside the box: a press on it is not on the backdrop.
        click(outside[0], outside[0], dialog.querySelector("p")!);
        expect(onChange).not.toHaveBeenCalled();
    });
});

test("Dialog never closes by its backdrop when dismissible is false", () => {
    const onChange = vi.fn();
    render(
        <Dialog
            label="Filters"
            open
            closeOnBackdrop
            dismissible={false}
            onChange={onChange}
        >
            Text
        </Dialog>,
    );
    const dialog = document.querySelector("dialog")!;
    dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
    fireEvent.pointerDown(dialog, outside[0]);
    fireEvent.click(dialog, outside[0]);
    expect(onChange).not.toHaveBeenCalled();
});
