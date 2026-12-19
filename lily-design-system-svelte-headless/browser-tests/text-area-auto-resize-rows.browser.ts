// autoResize keeps `rows` as the smallest height and leaves the width alone, in every engine (tasks.md P87-T16). CSS
// field-sizing: content does neither: every engine ignores `rows` with it and shrinks an unsized field to its text.
import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import TextAreaInput from "../components/TextAreaInput/TextAreaInput.svelte";

function size(autoResize: boolean, value: string) {
    const mounted = mount(TextAreaInput, {
        target: document.body,
        props: { label: "Details", rows: 5, autoResize, value },
    });
    flushSync();
    const { offsetWidth, offsetHeight } = document.querySelector("textarea")!;
    unmount(mounted);
    return { offsetWidth, offsetHeight };
}

test("an empty or short field is as large as one that does not resize", () => {
    const plain = size(false, "");
    expect(size(true, "")).toEqual(plain);
    expect(size(true, "one line")).toEqual(plain);
});

test("a long text makes it taller, never wider", () => {
    const plain = size(false, "");
    const grown = size(true, Array(12).fill("line").join("\n"));
    expect(grown.offsetHeight).toBeGreaterThan(plain.offsetHeight + 40);
    expect(grown.offsetWidth).toBe(plain.offsetWidth);
});
