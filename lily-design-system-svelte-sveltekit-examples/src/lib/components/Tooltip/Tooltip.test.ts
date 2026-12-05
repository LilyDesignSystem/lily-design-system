import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Tooltip.svelte";
import TriggerHost from "./TooltipTriggerTestHost.svelte";

describe("Tooltip", () => {
    test("hidden when not visible", () => {
        render(Subject, { props: { label: "Help text", visible: false } });
        expect(screen.queryByRole("tooltip")).toBeNull();
    });

    test("visible when visible is true", () => {
        render(Subject, { props: { label: "Help text", visible: true } });
        expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    test("displays label text", () => {
        render(Subject, { props: { label: "Additional info", visible: true } });
        expect(screen.getByRole("tooltip").textContent).toBe("Additional info");
    });

    test("supports id for aria-describedby linking", () => {
        render(Subject, { props: { label: "Tip", visible: true, id: "my-tip" } });
        expect(screen.getByRole("tooltip").id).toBe("my-tip");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "T", visible: true, "data-testid": "tt" } });
        expect(screen.getByTestId("tt")).toBeTruthy();
    });
});

describe("Tooltip with triggerId", () => {
    test("shows on the trigger's keyboard focus, hides on Escape and when focus leaves", async () => {
        const user = userEvent.setup();
        render(TriggerHost);
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        expect(screen.getByRole("tooltip").textContent).toBe("Save the draft");
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        await user.tab({ shift: true });
        expect(screen.getByRole("tooltip")).toBeTruthy();
        await user.tab();
        expect(screen.queryByRole("tooltip")).toBeNull();
    });

    test("shows on hover", async () => {
        const user = userEvent.setup();
        render(TriggerHost);
        await user.hover(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    test("an id that names nothing leaves it hidden", async () => {
        const user = userEvent.setup();
        render(TriggerHost, { props: { triggerId: "missing" } });
        await user.tab();
        expect(screen.queryByRole("tooltip")).toBeNull();
    });
});
