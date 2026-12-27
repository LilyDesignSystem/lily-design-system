// A component that keeps a prop in state follows it when the parent changes it (tasks.md P96-T60, as React's
// followed-prop.ts). These copied it once, so a controlled use showed the first value for ever.

import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, test } from "vitest";

import AccordionListItem from "./AccordionListItem";
import Collapsible from "./Collapsible";
import Details from "./Details";
import Expander from "./Expander";
import HamburgerMenu from "./HamburgerMenu";
import TaskListItem from "./TaskListItem";
import ToggleButton from "./ToggleButton";

type State = () => boolean;

const cases: [
    string,
    (on: State) => any,
    (root: HTMLElement) => boolean,
    (root: HTMLElement) => void,
][] = [
    [
        "AccordionListItem open",
        (on) => (
            <AccordionListItem open={on()}>
                <summary>More</summary>
            </AccordionListItem>
        ),
        (root) => root.querySelector("details")!.open,
        (root) => root.querySelector("summary")!.click(),
    ],
    [
        "Collapsible open",
        (on) => (
            <Collapsible
                summary="More"
                open={on()}
            >
                C
            </Collapsible>
        ),
        (root) => root.querySelector("details")!.open,
        (root) => root.querySelector("summary")!.click(),
    ],
    [
        "Details open",
        (on) => (
            <Details
                summary="More"
                open={on()}
            >
                C
            </Details>
        ),
        (root) => root.querySelector("details")!.open,
        (root) => root.querySelector("summary")!.click(),
    ],
    [
        "Expander expanded",
        (on) => (
            <Expander
                label="More"
                expanded={on()}
            >
                C
            </Expander>
        ),
        (root) => root.querySelector("button")!.getAttribute("aria-expanded") === "true",
        (root) => root.querySelector("button")!.click(),
    ],
    [
        "HamburgerMenu open",
        (on) => (
            <HamburgerMenu
                label="Menu"
                open={on()}
            >
                C
            </HamburgerMenu>
        ),
        (root) => root.querySelector("button")!.getAttribute("aria-expanded") === "true",
        (root) => root.querySelector("button")!.click(),
    ],
    [
        "TaskListItem checked",
        (on) => (
            <TaskListItem
                label="Clean"
                checked={on()}
            />
        ),
        (root) => root.querySelector("input")!.checked,
        (root) => root.querySelector("input")!.click(),
    ],
    [
        "ToggleButton pressed",
        (on) => (
            <ToggleButton
                label="Bold"
                pressed={on()}
            />
        ),
        (root) => root.querySelector("button")!.getAttribute("aria-pressed") === "true",
        (root) => root.querySelector("button")!.click(),
    ],
];

const settle = async () => {
    // A <details> reports a toggle in a later task.
    await new Promise((resolve) => setTimeout(resolve, 0));
    flush();
};

describe("a changed prop is shown", () => {
    test.each(cases)(
        "%s: follows the parent, and the user can still change it",
        async (_name, mount, read, act) => {
            const [on, setOn] = createSignal(false);
            const { container } = render(() => <div>{mount(on)}</div>);
            expect(read(container)).toBe(false);
            setOn(true);
            await settle();
            expect(read(container)).toBe(true);
            setOn(false);
            await settle();
            expect(read(container)).toBe(false);
            act(container);
            await settle();
            expect(read(container)).toBe(true);
        },
    );

    test("Expander closed by its parent gives focus back to its button", async () => {
        const [on, setOn] = createSignal(true);
        const { container } = render(() => (
            <Expander
                label="More"
                expanded={on()}
            >
                <button type="button">Done</button>
            </Expander>
        ));
        const [trigger, done] = container.querySelectorAll("button");
        done.focus();
        setOn(false);
        await settle();
        expect(container.querySelector("[role=region]")).toBeNull();
        expect(document.activeElement).toBe(trigger);
    });
});
