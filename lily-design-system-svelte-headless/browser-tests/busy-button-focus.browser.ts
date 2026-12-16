// A busy action keeps a full-strength focus ring under every reference theme (the Roadmaps DHCW tracker, "Keep a pending
// action's focus visible"; tasks.md P87-T15). Button's disabledFocusable renders aria-disabled="true", and with aria-busy
// the person's focus stays on it while the request runs. Themes drew it at opacity 0.5, which halves the ring too.
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

test.each(names)("%s: a focused busy button is drawn at full opacity with a ring", async (path) => {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.body.innerHTML = `
        <button type="button" id="before">Before</button>
        <button type="button" class="button" id="save" aria-disabled="true" aria-busy="true">Saving</button>`;
    // A key press puts the page in keyboard modality, so focus() matches :focus-visible; WebKit's Tab skips buttons.
    document.getElementById("before")!.focus();
    await userEvent.keyboard("{Shift}");
    const save = document.getElementById("save")!;
    save.focus();
    expect(save.matches(":focus-visible")).toBe(true);
    expect(document.activeElement).toBe(save);
    const css = getComputedStyle(save);
    expect(css.opacity).toBe("1");
    expect(css.outlineStyle).not.toBe("none");
});

test.each(names)("%s: an unfocused busy button still looks disabled", async (path) => {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.body.innerHTML =
        '<button type="button" class="button" id="save" aria-disabled="true">Save</button>';
    const plain = document.createElement("button");
    plain.className = "button";
    plain.textContent = "Save";
    document.body.append(plain);
    const save = getComputedStyle(document.getElementById("save")!);
    const rest = getComputedStyle(plain);
    // Some difference from an enabled button: opacity, colour, fill or cursor.
    const differs = ["opacity", "color", "backgroundColor", "cursor", "filter"].some(
        (key) => save[key as never] !== rest[key as never],
    );
    expect(differs).toBe(true);
});
