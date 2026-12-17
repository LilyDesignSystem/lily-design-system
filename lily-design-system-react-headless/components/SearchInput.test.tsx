import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type KeyboardEvent } from "react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./SearchInput";

describe("SearchInput", () => {
    test("renders a search input", () => {
        render(<Subject label="Search" />);
        expect(screen.getByRole("searchbox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(<Subject label="Search site" />);
        expect(screen.getByLabelText("Search site")).toBeTruthy();
    });

    test("supports required", () => {
        render(
            <Subject
                label="Search"
                required
            />,
        );
        expect((screen.getByRole("searchbox") as HTMLInputElement).required).toBe(true);
    });

    test("supports disabled", () => {
        render(
            <Subject
                label="Search"
                disabled
            />,
        );
        expect((screen.getByRole("searchbox") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="Search"
                data-testid="si"
            />,
        );
        expect(screen.getByTestId("si")).toBeTruthy();
    });
});

describe("SearchInput Escape (tasks.md P96-T53, as in the Svelte catalog)", () => {
    function Controlled({
        onKeyDown,
    }: {
        onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
    }) {
        const [value, setValue] = useState("");
        return (
            <>
                <Subject
                    label="Filter"
                    value={value}
                    onChange={setValue}
                    onKeyDown={onKeyDown}
                />
                <output>{value}</output>
            </>
        );
    }

    test("Escape clears the text, calls onChange with an empty string and stops there", async () => {
        const user = userEvent.setup();
        const outer = vi.fn();
        render(
            <div onKeyDown={outer}>
                <Controlled />
            </div>,
        );
        const input = screen.getByRole("searchbox") as HTMLInputElement;
        await user.type(input, "ward");
        expect(screen.getByRole("status").textContent).toBe("ward");
        outer.mockClear();
        await user.keyboard("{Escape}");
        expect(input.value).toBe("");
        expect(screen.getByRole("status").textContent).toBe("");
        expect(outer).not.toHaveBeenCalled();
    });

    test("Escape on an empty field passes through", async () => {
        const user = userEvent.setup();
        const outer = vi.fn();
        render(
            <div onKeyDown={outer}>
                <Controlled />
            </div>,
        );
        screen.getByRole("searchbox").focus();
        await user.keyboard("{Escape}");
        expect(outer).toHaveBeenCalledTimes(1);
    });

    test("the consumer's onKeyDown runs first and can keep the text", async () => {
        const user = userEvent.setup();
        render(
            <Controlled
                onKeyDown={(event) => {
                    if (event.key === "Escape") event.preventDefault();
                }}
            />,
        );
        const input = screen.getByRole("searchbox") as HTMLInputElement;
        await user.type(input, "ward");
        await user.keyboard("{Escape}");
        expect(input.value).toBe("ward");
    });

    test("a read-only field keeps its text", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <Subject
                label="Filter"
                value="ward"
                onChange={onChange}
                readOnly
            />,
        );
        screen.getByRole("searchbox").focus();
        await user.keyboard("{Escape}");
        expect(onChange).not.toHaveBeenCalled();
    });
});
