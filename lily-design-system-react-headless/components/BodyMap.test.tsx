import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./BodyMap";

const regions = [
    { id: "head", label: "Head" },
    { id: "left-arm", label: "Left arm" },
];

function Drawing() {
    return (
        <svg viewBox="0 0 10 10">
            <circle
                data-region="head"
                r="2"
                cx="5"
                cy="2"
            />
            <rect
                data-region="left-arm"
                x="0"
                y="4"
                width="2"
                height="4"
            />
        </svg>
    );
}

describe("BodyMap", () => {
    test("is a fieldset named by its legend, its drawing hidden, its regions checkboxes", () => {
        render(
            <Subject
                label="Where is the pain?"
                regions={regions}
            >
                <Drawing />
            </Subject>,
        );
        const group = screen.getByRole("group", { name: "Where is the pain?" });
        expect(group.tagName).toBe("FIELDSET");
        expect(group.querySelector(".body-map-figure")?.getAttribute("aria-hidden")).toBe("true");
        expect(screen.getAllByRole("checkbox").map((c) => (c as HTMLInputElement).checked)).toEqual(
            [false, false],
        );
    });

    test("Space toggles a region and the drawing shows it; a click on a shape toggles too; the form gets both", async () => {
        const user = userEvent.setup();
        render(
            <Subject
                label="Where is the pain?"
                regions={regions}
                name="sites"
            >
                <Drawing />
            </Subject>,
        );
        const head = screen.getByRole("checkbox", { name: "Head" }) as HTMLInputElement;
        head.focus();
        await user.keyboard(" ");
        expect(head.checked).toBe(true);
        expect(
            document.querySelector('circle[data-region="head"]')?.getAttribute("data-selected"),
        ).toBe("true");
        await user.click(document.querySelector('rect[data-region="left-arm"]') as Element);
        expect(
            (screen.getByRole("checkbox", { name: "Left arm" }) as HTMLInputElement).checked,
        ).toBe(true);
        expect(
            [...document.querySelectorAll<HTMLInputElement>('input[name="sites"]:checked')].map(
                (i) => i.value,
            ),
        ).toEqual(["head", "left-arm"]);
    });
});

test("the external form, checkboxes and drawing agree after cancellation, reset and immediate edits", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "map-owner";
    try {
        render(
            <Subject
                label="Pain"
                name="sites"
                form={form.id}
                regions={regions}
                defaultSelected={["head"]}
            >
                <Drawing />
            </Subject>,
        );
        const group = document.querySelector<HTMLFieldSetElement>("fieldset.body-map")!;
        const [head, arm] = group.querySelectorAll<HTMLInputElement>("input");
        const shape = group.querySelector("rect")!;
        const clickShape = () =>
            shape.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        const check = (values: string[]) => {
            expect(new FormData(form).getAll("sites")).toEqual(values);
            expect([head.checked, arm.checked]).toEqual(
                ["head", "left-arm"].map((id) => values.includes(id)),
            );
            expect(
                [...group.querySelectorAll("[data-selected]")].map((node) =>
                    node.getAttribute("data-region"),
                ),
            ).toEqual(values);
        };
        const settle = async (action: () => void) => {
            await act(async () => {
                action();
                await new Promise((resolve) => setTimeout(resolve, 0));
            });
        };
        check(["head"]);
        await settle(() => head.click());
        check([]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        await settle(() => form.reset());
        check([]);
        await settle(() => {
            form.reset();
            clickShape();
        });
        check(["head", "left-arm"]);
        await settle(() => {
            form.reset();
            head.click();
        });
        check([]);
        await settle(() => form.reset());
        check(["head"]);
        shape.addEventListener("click", (event) => event.preventDefault(), { once: true });
        await settle(clickShape);
        check(["head"]);
        group.disabled = true;
        await settle(clickShape);
        group.disabled = false;
        check(["head"]);
    } finally {
        form.remove();
    }
});

test("a controlled reset uses the latest selection without reporting an edit", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "controlled-sites";
    const changes: string[][] = [];
    try {
        const view = (selected: string[]) => (
            <Subject
                label="Pain"
                name="sites"
                form={form.id}
                regions={regions}
                selected={selected}
                onChange={(choice) => changes.push(choice)}
            >
                <Drawing />
            </Subject>
        );
        const { rerender } = render(view(["head"]));
        rerender(view(["left-arm"]));
        await act(async () => {
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(new FormData(form).getAll("sites")).toEqual(["left-arm"]);
        expect(document.querySelector("rect")?.getAttribute("data-selected")).toBe("true");
        expect(changes).toEqual([]);
        await userEvent.click(screen.getByRole("checkbox", { name: "Head" }));
        expect(changes).toEqual([["left-arm", "head"]]);
        expect(new FormData(form).getAll("sites")).toEqual(["left-arm"]);
    } finally {
        form.remove();
    }
});

test("reset keeps the starting IDs when the caller reuses its defaults array", async () => {
    const initial = ["head"];
    const { container } = render(
        <form>
            <Subject
                label="Pain"
                name="sites"
                regions={regions}
                defaultSelected={initial}
            />
        </form>,
    );
    const form = container.querySelector("form")!;
    await userEvent.click(screen.getByRole("checkbox", { name: "Head" }));
    initial.splice(0, 1, "left-arm");
    await act(async () => {
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(new FormData(form).getAll("sites")).toEqual(["head"]);
});
