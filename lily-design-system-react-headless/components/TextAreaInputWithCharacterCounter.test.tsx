import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TextAreaInputWithCharacterCounter";

describe("TextAreaInputWithCharacterCounter", () => {
    test("renders root element with canonical class", () => {
        const { container } = render(
            <Subject
                label="Demo"
                maxLength={100}
            />,
        );
        const el = container.querySelector(".text-area-input-with-character-counter");
        expect(el).toBeTruthy();
        expect(el?.tagName.toLowerCase()).toBe("div");
    });

    test("appends className prop to root", () => {
        const { container } = render(
            <Subject
                label="Demo"
                className="extra"
                maxLength={100}
            />,
        );
        const el = container.querySelector(".text-area-input-with-character-counter");
        expect(el?.className).toContain("text-area-input-with-character-counter");
        expect(el?.className).toContain("extra");
    });

    test("counts with the numbers alone by default: no English", () => {
        const { container } = render(
            <Subject
                label="Demo"
                maxLength={100}
            />,
        );
        expect(container.textContent).toContain("0 / 100");
        expect(container.textContent).not.toMatch(/characters|of/);
    });

    test("fills in the consumer's counterTemplate", () => {
        const { container } = render(
            <Subject
                label="Demo"
                maxLength={100}
                counterTemplate="{count} de {max} caractères"
            />,
        );
        expect(container.textContent).toContain("0 de 100 caractères");
    });

    test("the counter is not live itself: a status takes it once typing pauses", () => {
        vi.useFakeTimers();
        const { rerender, container } = render(
            <Subject
                label="Demo"
                maxLength={10}
                value=""
            />,
        );
        expect(container.querySelector("[aria-live]")).toBeNull();
        for (const value of ["a", "ab", "abc"]) {
            rerender(
                <Subject
                    label="Demo"
                    maxLength={10}
                    value={value}
                />,
            );
            act(() => vi.advanceTimersByTime(300));
        }
        expect(screen.getByRole("status").textContent).toBe("0 / 10");
        act(() => vi.advanceTimersByTime(1000));
        expect(screen.getByRole("status").textContent).toBe("3 / 10");
        const field = screen.getByLabelText("Demo");
        expect(
            document
                .getElementById(field.getAttribute("aria-describedby")!)!
                .contains(screen.getByRole("status")),
        ).toBe(true);
        vi.useRealTimers();
    });
});

test("uncontrolled typing updates all template slots using native maxlength units", () => {
    const onChange = vi.fn();
    const { container } = render(
        <Subject
            label="Message"
            maxLength={10}
            onChange={onChange}
            counterTemplate="{count}/{max} ({max}, {count})"
        />,
    );
    const field = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "A🌻" } });
    expect(field.value).toBe("A🌻");
    expect(onChange).toHaveBeenCalledWith("A🌻");
    expect(container.querySelector("[aria-hidden]")?.textContent).toBe("3/10 (10, 3)");
});

test("a form reset clears uncontrolled text and cancels pending announcements", () => {
    vi.useFakeTimers();
    try {
        const onChange = vi.fn();
        render(
            <form>
                <Subject
                    label="Message"
                    maxLength={20}
                    announceDelay={500}
                    onChange={onChange}
                />
            </form>,
        );
        const field = screen.getByRole("textbox") as HTMLTextAreaElement;
        fireEvent.change(field, { target: { value: "Draft" } });
        expect(field.value).toBe("Draft");
        field.form!.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        act(() => {
            field.form!.reset();
            vi.advanceTimersByTime(10);
        });
        expect(field.value).toBe("Draft");
        act(() => {
            field.form!.reset();
            vi.advanceTimersByTime(10);
        });
        expect(field.value).toBe("");
        act(() => vi.advanceTimersByTime(500));
        expect(screen.getByRole("status").textContent).toBe("0 / 20");
        expect(onChange).toHaveBeenCalledOnce();
    } finally {
        vi.useRealTimers();
    }
});

test("the textarea owns its guidance, name and validation alongside a unique counter", () => {
    const { getByRole } = render(
        <Subject
            maxLength={20}
            aria-label="Travel"
            aria-invalid="grammar"
            aria-errormessage="error"
            aria-describedby="hint  advice hint"
            data-kind="travel"
        />,
    );
    const field = getByRole("textbox", { name: "Travel" });
    expect(field.getAttribute("aria-invalid")).toBe("grammar");
    expect(field.getAttribute("aria-errormessage")).toBe("error");
    const counter = getByRole("status").parentElement!;
    expect(counter.id).toBeTruthy();
    expect(field.getAttribute("aria-describedby")).toBe(counter.id + " hint advice");
    expect(field.parentElement!.dataset.kind).toBe("travel");
    for (const attr of ["aria-label", "aria-invalid", "aria-errormessage", "aria-describedby"])
        expect(field.parentElement!.hasAttribute(attr)).toBe(false);
});
test("a forwarded label reference follows the field until a visible label takes over", () => {
    const example = (id?: string) => (
        <>
            <span id="title">Prompt</span>
            <label htmlFor="message">Message</label>
            <Subject
                maxLength={8}
                inputId={id}
                aria-labelledby="title"
            />
        </>
    );
    const { getByRole, rerender } = render(example());
    const field = getByRole("textbox", { name: "Prompt" });
    rerender(example("message"));
    expect(getByRole("textbox", { name: "Message" })).toBe(field);
    expect(field.hasAttribute("aria-labelledby")).toBe(false);
});
test("a named group keeps its own label when the textarea has an explicit name", () => {
    const { getByRole } = render(
        <Subject
            maxLength={10}
            role="group"
            aria-label="Post"
            label="Title"
        />,
    );
    expect(
        getByRole("group", { name: "Post" }).contains(getByRole("textbox", { name: "Title" })),
    ).toBe(true);
});
test("zero delay announces an edit without waiting for the next task", () => {
    vi.useFakeTimers();
    try {
        const { getByRole } = render(
            <Subject
                label="Reply"
                maxLength={8}
                announceDelay={0}
            />,
        );
        fireEvent.change(getByRole("textbox"), { target: { value: "Yes" } });
        expect(getByRole("status").textContent).toBe("3 / 8");
        expect(vi.getTimerCount()).toBe(0);
    } finally {
        vi.useRealTimers();
    }
});
