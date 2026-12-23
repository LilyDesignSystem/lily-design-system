import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TileMap";

describe("TileMap", () => {
    test("renders a div with class tile-map", () => {
        const { container } = render(<Subject label="USA tile map">x</Subject>);
        const root = container.querySelector(".tile-map");
        expect(root).toBeTruthy();
        expect(root?.tagName).toBe("DIV");
    });

    test("applies role=group with aria-label and aria-roledescription", () => {
        render(<Subject label="USA tile map">x</Subject>);
        const map = screen.getByRole("group", { name: "USA tile map" });
        expect(map.getAttribute("aria-roledescription")).toBe("tile map");
    });

    test("P80-T9 reads every place and its value without the drawing: a labelled group, never an img", () => {
        render(
            <Subject label="Regions">
                <button data-tile>North, 12</button>
                <button
                    data-tile
                    aria-label="South, 7"
                >
                    S
                </button>
            </Subject>,
        );
        const map = screen.getByRole("group", { name: "Regions" });
        expect(map.getAttribute("role")).toBe("group");
        expect(map.closest('[role="img"]')).toBeNull();
        const names = Array.from(map.querySelectorAll("[data-tile]")).map(
            (t) => t.getAttribute("aria-label") ?? t.textContent?.trim(),
        );
        expect(names).toEqual(["North, 12", "South, 7"]);
    });

    test("renders children content", () => {
        const { container } = render(
            <Subject label="x">
                <span>tiles</span>
            </Subject>,
        );
        expect(container.textContent).toBe("tiles");
    });

    test("ArrowRight moves focus to the next tile", () => {
        const { container } = render(
            <Subject label="x">
                <button
                    data-tile
                    tabIndex={0}
                >
                    A
                </button>
                <button
                    data-tile
                    tabIndex={-1}
                >
                    B
                </button>
                <button
                    data-tile
                    tabIndex={-1}
                >
                    C
                </button>
            </Subject>,
        );
        const tiles = Array.from(container.querySelectorAll("[data-tile]")) as HTMLElement[];
        tiles[0].focus();
        fireEvent.keyDown(container.querySelector(".tile-map")!, { key: "ArrowRight" });
        expect(document.activeElement).toBe(tiles[1]);
    });

    test("ArrowLeft moves focus to the previous tile", () => {
        const { container } = render(
            <Subject label="x">
                <button
                    data-tile
                    tabIndex={-1}
                >
                    A
                </button>
                <button
                    data-tile
                    tabIndex={0}
                >
                    B
                </button>
            </Subject>,
        );
        const tiles = Array.from(container.querySelectorAll("[data-tile]")) as HTMLElement[];
        tiles[1].focus();
        fireEvent.keyDown(container.querySelector(".tile-map")!, { key: "ArrowLeft" });
        expect(document.activeElement).toBe(tiles[0]);
    });

    test("Enter dispatches a tile-activate event on the focused tile", () => {
        const { container } = render(
            <Subject label="x">
                <button
                    data-tile
                    tabIndex={0}
                >
                    A
                </button>
            </Subject>,
        );
        const tile = container.querySelector("[data-tile]") as HTMLElement;
        const handler = vi.fn();
        tile.addEventListener("tile-activate", handler);
        tile.focus();
        fireEvent.keyDown(container.querySelector(".tile-map")!, { key: "Enter" });
        expect(handler).toHaveBeenCalledOnce();
    });

    test("Escape blurs the focused tile", () => {
        const { container } = render(
            <Subject label="x">
                <button
                    data-tile
                    tabIndex={0}
                >
                    A
                </button>
            </Subject>,
        );
        const tile = container.querySelector("[data-tile]") as HTMLElement;
        tile.focus();
        expect(document.activeElement).toBe(tile);
        fireEvent.keyDown(container.querySelector(".tile-map")!, { key: "Escape" });
        expect(document.activeElement).not.toBe(tile);
    });

    test("does not crash when there are no tiles", () => {
        const { container } = render(<Subject label="x">no tiles</Subject>);
        // should not throw
        expect(() =>
            fireEvent.keyDown(container.querySelector(".tile-map")!, { key: "ArrowRight" }),
        ).not.toThrow();
    });
});

test("map navigation skips hidden, disabled, inert and nested places", () => {
    render(
        <Subject label="Map">
            <button data-tile>A</button>
            <button
                data-tile
                aria-disabled="true"
            >
                B
            </button>
            <div hidden>
                <button data-tile>C</button>
            </div>
            <div inert>
                <button data-tile>D</button>
            </div>
            <Subject label="Inset">
                <button data-tile>E</button>
            </Subject>
            <button data-tile>F</button>
        </Subject>,
    );
    const first = screen.getByText("A");
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByText("F"));
});

test("ArrowDown chooses the nearest centre in the next row before considering further rows", () => {
    render(
        <Subject label="Map">
            {["A", "B", "C", "D"].map((name) => (
                <button
                    key={name}
                    data-tile
                >
                    {name}
                </button>
            ))}
        </Subject>,
    );
    const tiles = screen.getAllByRole("button");
    const bounds = [
        [0, 0],
        [100, 20],
        [50, 20],
        [0, 40],
    ];
    tiles.forEach(
        (tile, i) =>
            (tile.getBoundingClientRect = () => new DOMRect(bounds[i][0], bounds[i][1], 20, 20)),
    );
    tiles[0].focus();
    fireEvent.keyDown(tiles[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(tiles[2]);
});

test("filters and input method composition retain their own keys", () => {
    render(
        <Subject label="Map">
            <input aria-label="Filter" />
            <button data-tile>A</button>
            <button data-tile>B</button>
        </Subject>,
    );
    const input = screen.getByRole("textbox");
    input.focus();
    expect(fireEvent.keyDown(input, { key: "ArrowRight" })).toBe(true);
    expect(document.activeElement).toBe(input);
    const first = screen.getByText("A");
    first.focus();
    expect(fireEvent.keyDown(first, { key: "ArrowRight", isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(first, { key: "ArrowRight", keyCode: 229 })).toBe(true);
    expect(document.activeElement).toBe(first);
});

test("custom key handlers can cancel one direction and leave other keys to the map", () => {
    const onKeyDown = vi.fn((event: { key: string; preventDefault(): void }) => {
        if (event.key === "ArrowLeft") event.preventDefault();
    });
    render(
        <Subject
            label="Map"
            onKeyDown={onKeyDown}
        >
            <button data-tile>A</button>
            <button data-tile>B</button>
        </Subject>,
    );
    const first = screen.getByText("A");
    const second = screen.getByText("B");
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(second);
    expect(onKeyDown).toHaveBeenCalledTimes(2);
});

test("unavailable tiles block native keyboard activation and held keys do not activate twice", () => {
    render(
        <Subject label="Map">
            <button
                data-tile
                aria-disabled="true"
            >
                A
            </button>
            <button data-tile>B</button>
        </Subject>,
    );
    const activate = vi.fn();
    screen.getByRole("group").addEventListener("tile-activate", activate);
    const [first, second] = screen.getAllByRole("button");
    first.focus();
    expect(fireEvent.keyDown(first, { key: "Enter" })).toBe(false);
    expect(activate).not.toHaveBeenCalled();
    second.focus();
    fireEvent.keyDown(second, { key: "Enter" });
    fireEvent.keyDown(second, { key: "Enter", repeat: true });
    expect(activate).toHaveBeenCalledOnce();
});
