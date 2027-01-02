// What `liveValue` writes into an input, and what it leaves alone.
import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, expect, test } from "vitest";
import { liveValue } from "./live-value";

afterEach(() => cleanup());

function box(type: string, start: unknown) {
    let set!: (next: unknown) => void;
    const { container } = render(() => {
        const [value, setValue] = createSignal<unknown>(start);
        set = (next) => setValue(() => next);
        return (
            <input
                type={type}
                ref={liveValue(value)}
            />
        );
    });
    flush();
    const input = container.querySelector("input")!;
    return {
        input,
        set: (next: unknown) => {
            set(next);
            flush();
        },
    };
}

test("shows the value, and empties the box for null or an empty string", () => {
    const { input, set } = box("text", "a");
    expect(input.value).toBe("a");
    set("b");
    expect(input.value).toBe("b");
    set(null);
    expect(input.value).toBe("");
    set("c");
    set("");
    expect(input.value).toBe("");
});

test("leaves the box to the person when there is no value", () => {
    const { input, set } = box("text", undefined);
    input.value = "typed";
    set("d");
    input.value = "typed";
    set(undefined);
    expect(input.value).toBe("typed");
});

test("leaves a number written another way, and an empty number box, alone", () => {
    const { input, set } = box("number", 3);
    input.value = "2.0";
    set(2);
    expect(input.value).toBe("2.0");
    input.value = "";
    set("");
    expect(input.value).toBe("");
    set(0);
    expect(input.value).toBe("0");
    set("");
    expect(input.value).toBe("");
    set(5);
    set(6);
    expect(input.value).toBe("6");
});
