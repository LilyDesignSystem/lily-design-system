import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import Subject from "./CharacterCounter";

const root = (container: HTMLElement) => container.querySelector(".character-counter")!;
const visible = (container: HTMLElement) => container.querySelector(".character-counter-text")!;

describe("CharacterCounter", () => {
    afterEach(() => vi.useRealTimers());

    test("renders a span with the base class, a visible count and a status", () => {
        const { container } = render(
            <Subject
                count={5}
                max={280}
            />,
        );
        expect(root(container).tagName).toBe("SPAN");
        expect(root(container).hasAttribute("role")).toBe(false);
        expect(root(container).hasAttribute("aria-live")).toBe(false);
        expect(screen.getByRole("status")).toBeTruthy();
    });

    test("displays count only when no max, and count / max with one", () => {
        const { container, rerender } = render(<Subject count={42} />);
        expect(visible(container).textContent).toBe("42");
        expect(screen.getByRole("status").textContent).toBe("42");
        rerender(
            <Subject
                count={42}
                max={280}
            />,
        );
        expect(visible(container).textContent).toBe("42 / 280");
    });

    test("the visible count is hidden from assistive technology; the status is what is read", () => {
        const { container } = render(<Subject count={1} />);
        expect(visible(container).getAttribute("aria-hidden")).toBe("true");
        expect(screen.getByRole("status").classList.contains("screen-reader-span")).toBe(true);
    });

    test("a run of changes is announced once, after the pause", () => {
        vi.useFakeTimers();
        const { container, rerender } = render(
            <Subject
                count={0}
                max={10}
            />,
        );
        for (const count of [1, 2, 3, 4]) {
            rerender(
                <Subject
                    count={count}
                    max={10}
                />,
            );
            act(() => vi.advanceTimersByTime(300));
        }
        expect(visible(container).textContent).toBe("4 / 10");
        expect(screen.getByRole("status").textContent).toBe("0 / 10");
        act(() => vi.advanceTimersByTime(1000));
        expect(screen.getByRole("status").textContent).toBe("4 / 10");
    });

    test("announceDelay sets the pause", () => {
        vi.useFakeTimers();
        const { rerender } = render(
            <Subject
                count={0}
                announceDelay={200}
            />,
        );
        rerender(
            <Subject
                count={7}
                announceDelay={200}
            />,
        );
        act(() => vi.advanceTimersByTime(199));
        expect(screen.getByRole("status").textContent).toBe("0");
        act(() => vi.advanceTimersByTime(1));
        expect(screen.getByRole("status").textContent).toBe("7");
    });

    test("exposes data-count, data-remaining and data-over-limit on the root", () => {
        const { container, rerender } = render(
            <Subject
                count={50}
                max={280}
            />,
        );
        expect(root(container).getAttribute("data-count")).toBe("50");
        expect(root(container).getAttribute("data-remaining")).toBe("230");
        expect(root(container).getAttribute("data-over-limit")).toBeNull();
        rerender(
            <Subject
                count={300}
                max={280}
            />,
        );
        expect(root(container).getAttribute("data-over-limit")).toBe("true");
    });

    test("applies aria-label to the status", () => {
        render(<Subject label="Character count" />);
        expect(screen.getByRole("status").getAttribute("aria-label")).toBe("Character count");
    });

    test("passes through additional HTML attributes", () => {
        render(<Subject data-testid="counter" />);
        expect(screen.getByTestId("counter").classList.contains("character-counter")).toBe(true);
    });

    test("format gives your words to the visible text and the status", () => {
        vi.useFakeTimers();
        const format = ({ remaining, over }: { remaining?: number; over: boolean }) =>
            over ? `${-remaining!} too many` : `${remaining} left`;
        const { container, rerender } = render(
            <Subject
                count={8}
                max={10}
                format={format}
            />,
        );
        const status = container.querySelector("[role=status]")!;
        expect(visible(container).textContent).toBe("2 left");
        expect(status.textContent).toBe("2 left");
        rerender(
            <Subject
                count={13}
                max={10}
                format={format}
            />,
        );
        act(() => vi.advanceTimersByTime(1000));
        expect(visible(container).textContent).toBe("3 too many");
        expect(status.textContent).toBe("3 too many");
    });

    test("below the threshold the status is empty and data-below-threshold is set", () => {
        vi.useFakeTimers();
        const { container, rerender } = render(
            <Subject
                count={5}
                max={100}
                threshold={75}
            />,
        );
        const status = container.querySelector("[role=status]")!;
        expect(status.textContent).toBe("");
        expect(root(container).hasAttribute("data-below-threshold")).toBe(true);
        expect(vi.getTimerCount()).toBe(0);
        rerender(
            <Subject
                count={80}
                max={100}
                threshold={75}
            />,
        );
        expect(root(container).hasAttribute("data-below-threshold")).toBe(false);
        act(() => vi.advanceTimersByTime(1000));
        expect(status.textContent).toBe("80 / 100");
    });
});
