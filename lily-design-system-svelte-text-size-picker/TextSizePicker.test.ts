import { render, screen, fireEvent, cleanup } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import TextSizePicker, {
    initialSize,
    sizeName,
    TEXT_SIZE_STEPS,
    USER_CHOSEN_SIZES,
} from "./TextSizePicker.svelte";

const SIZES = ["small", "medium", "large", "x-large"];

function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

/** Open the listbox and click the option for `slug`. */
async function pick(slug: string, sizes: string[] = SIZES): Promise<void> {
    await fireEvent.click(screen.getByRole("button"));
    const opts = document.querySelectorAll(".text-size-picker-option");
    await fireEvent.click(opts[sizes.indexOf(slug)]);
}

beforeEach(() => {
    document.documentElement.removeAttribute("data-text-size");
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    document.documentElement.removeAttribute("data-text-size");
});

describe("TextSizePicker — markup contract (§7.1–§7.5)", () => {
    test("§7.1 renders a button that controls a listbox", () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        const button = screen.getByRole("button");
        expect(button.tagName).toBe("BUTTON");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.getAttribute("aria-haspopup")).toBe("listbox");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        const listId = button.getAttribute("aria-controls");
        expect(listId).toBeTruthy();
        expect(document.getElementById(listId!)?.getAttribute("role")).toBe("listbox");
    });

    test("§7.1 the button renders the default 'A' SVG icon, hidden from assistive tech", () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        const icon = document.querySelector(".text-size-picker-icon") as SVGElement;
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("path")).toBeTruthy();
    });

    test("§7.2 aria-label names the button and the listbox", () => {
        render(TextSizePicker, { props: { label: "Choose text size", sizes: SIZES } });
        expect(screen.getByRole("button", { name: "Choose text size" })).toBeTruthy();
        const list = document.querySelector(".text-size-picker-list") as HTMLElement;
        expect(list.getAttribute("aria-label")).toBe("Choose text size");
    });

    test("§7.3 one option per size; the hidden input carries the supplied name", async () => {
        render(TextSizePicker, {
            props: { label: "Text size", sizes: SIZES, name: "scale" },
        });
        await flush();
        const options = document.querySelectorAll(".text-size-picker-option");
        expect(options.length).toBe(SIZES.length);
        const hidden = document.querySelector('input[type="hidden"]') as HTMLInputElement;
        expect(hidden.name).toBe("scale");
        expect(hidden.value).toBe("medium");
    });

    test("§7.4 the listbox is hidden until the button is activated", async () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        const list = document.querySelector(".text-size-picker-list") as HTMLElement;
        expect(list.hasAttribute("hidden")).toBe(true);
        await fireEvent.click(screen.getByRole("button"));
        expect(list.hasAttribute("hidden")).toBe(false);
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.4 the active size is the aria-selected option", async () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        await flush();
        await fireEvent.click(screen.getByRole("button"));
        const selected = document.querySelectorAll('[role="option"][aria-selected="true"]');
        expect(selected.length).toBe(1);
        expect(selected[0].textContent?.trim()).toBe("Medium");
    });

    test("§7.5 default labels title-case the slug", () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: ["small", "x-large"] } });
        expect(screen.getByText("Small")).toBeTruthy();
        expect(screen.getByText("X Large")).toBeTruthy();
    });

    test("§7.5 sizeName is the exported resolver the default labels use", () => {
        expect(sizeName("small")).toBe("Small");
        expect(sizeName("x-large")).toBe("X Large");
        render(TextSizePicker, { props: { label: "Text size", sizes: ["x-large"] } });
        expect(screen.getByText(sizeName("x-large"))).toBeTruthy();
    });

    test("§7.5 sizeLabels override the default title-case label", () => {
        render(TextSizePicker, {
            props: {
                label: "Text size",
                sizes: ["small", "large"],
                sizeLabels: { small: "Compact", large: "Comfortable" },
            },
        });
        expect(screen.getByText("Compact")).toBeTruthy();
        expect(screen.getByText("Comfortable")).toBeTruthy();
    });
});

describe("TextSizePicker — keyboard contract (APG listbox)", () => {
    async function openWith(key: string) {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        await flush();
        const button = screen.getByRole("button");
        await fireEvent.keyDown(button, { key });
        await flush();
        return {
            button,
            list: document.querySelector(".text-size-picker-list") as HTMLElement,
        };
    }

    test("§7.14 ArrowDown, Enter and Space all open the listbox", async () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            const { list } = await openWith(key);
            expect(list.hasAttribute("hidden")).toBe(false);
            document.body.innerHTML = "";
        }
    });

    test("§7.14 ArrowUp opens with the last option active", async () => {
        const { list } = await openWith("ArrowUp");
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[SIZES.length - 1].id);
    });

    test("§7.15 arrows move the active descendant and clamp", async () => {
        const { list } = await openWith("ArrowDown");
        // "medium" resolves as the initial size, so index 1 is active.
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[1].id);
        await fireEvent.keyDown(list, { key: "ArrowUp" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
        await fireEvent.keyDown(list, { key: "ArrowUp" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
    });

    test("§7.15 Home and End jump to the first and last option", async () => {
        const { list } = await openWith("ArrowDown");
        await fireEvent.keyDown(list, { key: "End" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[SIZES.length - 1].id);
        await fireEvent.keyDown(list, { key: "Home" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
    });

    test("§7.16 Enter selects the active option, applies it, and closes", async () => {
        const { button, list } = await openWith("ArrowDown");
        await fireEvent.keyDown(list, { key: "End" });
        await fireEvent.keyDown(list, { key: "Enter" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(document.documentElement.dataset.textSize).toBe("x-large");
    });

    test("§7.16 Escape closes without changing the size", async () => {
        const { list } = await openWith("ArrowDown");
        await fireEvent.keyDown(list, { key: "End" });
        await fireEvent.keyDown(list, { key: "Escape" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset.textSize).toBe("medium");
    });

    test("§7.17 typeahead moves the active descendant by label prefix", async () => {
        const { list } = await openWith("ArrowDown");
        await fireEvent.keyDown(list, { key: "s" });
        // "Small" is index 0.
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
    });
});

describe("TextSizePicker — application (§7.6–§7.10)", () => {
    test("§7.6 default initial value is 'medium' when present in sizes", async () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("medium");
    });

    test("§7.6 default initial value falls back to sizes[0] when 'medium' is absent", async () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: ["small", "large"] } });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("small");
    });

    test("§7.7 sets data-text-size on documentElement", async () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("medium");
    });

    test("§7.8 selecting an option updates data-text-size, fires onChange, and closes the listbox", async () => {
        const onChange = vi.fn();
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES, onChange } });
        await flush();
        await pick("x-large");
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("x-large");
        expect(onChange).toHaveBeenCalledWith("x-large");
        // A pointer selection closes, exactly as Enter does. The asymmetry
        // would be invisible to a consumer reading the DOM: a stale
        // aria-expanded over a hidden list makes every later click miss
        // the options.
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
        expect(document.querySelector(".text-size-picker-list")!.hasAttribute("hidden")).toBe(true);
    });

    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        render(TextSizePicker, {
            props: { label: "Text size", sizes: SIZES, storageKey: "lily-text-size" },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("medium");
        expect(localStorage.getItem("lily-text-size")).toBeNull();
        await pick("large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
    });

    test("§7.9 persists to localStorage and reads back on a fresh mount", async () => {
        const { unmount } = render(TextSizePicker, {
            props: { label: "Text size", sizes: SIZES, storageKey: "lily-text-size" },
        });
        await flush();
        await pick("large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
        unmount();

        document.documentElement.removeAttribute("data-text-size");
        render(TextSizePicker, {
            props: { label: "Text size", sizes: SIZES, storageKey: "lily-text-size" },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("large");
    });

    test("§7.10 a supplied value prop wins over storage and defaults", async () => {
        localStorage.setItem("lily-text-size", "x-large");
        render(TextSizePicker, {
            props: {
                label: "Text size",
                sizes: SIZES,
                value: "small",
                storageKey: "lily-text-size",
            },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("small");
    });
});

describe("TextSizePicker — spread + custom children (§7.12–§7.13)", () => {
    test("§7.12 extra attributes spread onto the <select>", () => {
        render(TextSizePicker, {
            props: { label: "Text size", sizes: SIZES, "data-testid": "ts" },
        });
        expect(screen.getByTestId("ts")).toBeTruthy();
    });

    test("§7.13 children snippet replaces the button glyph and receives ChildArgs", async () => {
        const customSnippet = (($anchor: Comment, args: any) => {
            const node = document.createElement("span");
            const a = args();
            node.setAttribute("data-testid", "custom");
            node.setAttribute("data-open", String(a.open));
            node.setAttribute("data-value", a.value);
            node.setAttribute("data-label-x-large", a.labelFor("x-large"));
            node.textContent = "custom glyph";
            $anchor.before(node);
        }) as any;

        render(TextSizePicker, {
            props: {
                label: "Text size",
                sizes: SIZES,
                // Explicit value: the raw test snippet reads its args once at
                // first render, before the effect resolves an initial size.
                value: "large",
                children: customSnippet,
            },
        });
        await flush();
        const custom = screen.getByTestId("custom");
        // The custom glyph replaces the default "A" inside the button.
        expect(custom.closest("button")?.className).toContain("text-size-picker-button");
        expect(document.querySelector(".text-size-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
        expect(custom.getAttribute("data-value")).toBe("large");
        expect(custom.getAttribute("data-label-x-large")).toBe("X Large");
    });
});

describe("TextSizePicker — accessibility hardening (§7.14–§7.17)", () => {
    async function openPicker(sizes: string[] = SIZES, extra: Record<string, unknown> = {}) {
        render(TextSizePicker, {
            props: { label: "Text size", sizes, ...extra },
        });
        await flush();
        await fireEvent.click(screen.getByRole("button"));
        await flush();
        return {
            button: screen.getByRole("button"),
            list: document.querySelector(".text-size-picker-list") as HTMLElement,
        };
    }

    const active = (list: HTMLElement) => list.querySelector("[data-active]")?.textContent?.trim();

    test("§7.14 Tab from the open list puts focus on the button before closing", async () => {
        const { button, list } = await openPicker();
        expect(document.activeElement).toBe(list);
        await fireEvent.keyDown(list, { key: "Tab" });
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first.
        expect(document.activeElement).toBe(button);
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.15 a repeated typeahead character cycles through its matches", async () => {
        const { list } = await openPicker(["d1", "d2", "d3", "m"], {
            sizeLabels: { d1: "Dark", d2: "Dim", d3: "Dracula", m: "Light" },
            defaultValue: "m",
        });
        await fireEvent.keyDown(list, { key: "d" });
        expect(active(list)).toBe("Dark");
        await fireEvent.keyDown(list, { key: "d" });
        expect(active(list)).toBe("Dim");
        await fireEvent.keyDown(list, { key: "d" });
        expect(active(list)).toBe("Dracula");
    });

    test("§7.16 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `s${String(i).padStart(2, "0")}`);
        const { list } = await openPicker(many);
        await fireEvent.keyDown(list, { key: "PageDown" });
        expect(active(list)).toBe("S10");
        await fireEvent.keyDown(list, { key: "PageDown" });
        expect(active(list)).toBe("S20");
        await fireEvent.keyDown(list, { key: "PageDown" });
        expect(active(list)).toBe("S24");
        await fireEvent.keyDown(list, { key: "PageUp" });
        expect(active(list)).toBe("S14");
    });

    test("§7.17 an empty list opens without aria-activedescendant", async () => {
        const { list } = await openPicker([]);
        expect(list.hasAttribute("hidden")).toBe(false);
        expect(list.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("TextSizePicker — idempotent apply (§7.18)", () => {
    test("§7.18 onChange fires once per changed value, not once per effect run", async () => {
        const onChange = vi.fn();
        const { rerender } = render(TextSizePicker, {
            props: { label: "Text size", sizes: SIZES, onChange },
        });
        await flush();
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenLastCalledWith("medium");

        await pick("large");
        await flush();
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith("large");

        // A prop change re-runs the apply effect. Re-applying the same
        // size must not re-fire onChange: a consumer callback that writes
        // reactive state would re-enter the effect until Svelte gives up
        // updating the component (effect_update_depth_exceeded) and the
        // listbox freezes.
        await rerender({ storageKey: "lily-text-size-later" });
        await flush();
        expect(onChange).toHaveBeenCalledTimes(2);
    });
});

describe("TextSizePicker — focus never scrolls the page (§7.19)", () => {
    test("§7.19 opening the listbox, closing via Escape, and closing via Tab all pass preventScroll", async () => {
        const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        await flush();

        await fireEvent.click(screen.getByRole("button"));
        await flush();
        const list = document.querySelector(".text-size-picker-list") as HTMLElement;
        expect(list.matches(":focus")).toBe(true);
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        await fireEvent.keyDown(list, { key: "Escape" });
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        await fireEvent.click(screen.getByRole("button"));
        await flush();
        await fireEvent.keyDown(document.querySelector(".text-size-picker-list") as HTMLElement, {
            key: "Tab",
        });
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        focusSpy.mockRestore();
    });
});

describe("TextSizePicker — tooltip (§7.20–§7.25)", () => {
    function setup() {
        render(TextSizePicker, { props: { label: "Text size", sizes: SIZES } });
        const button = document.querySelector(".text-size-picker-button") as HTMLButtonElement;
        const tip = document.querySelector(".text-size-picker-tooltip") as HTMLElement;
        return { button, tip };
    }

    test("§7.20 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe("Text size");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.hasAttribute("aria-describedby")).toBe(false);
        expect(tip.previousElementSibling).toBe(button);
    });

    test("§7.21 pointer over the button shows it; leaving hides it", async () => {
        const { button, tip } = setup();
        await fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        await fireEvent.mouseLeave(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.22 it stays visible while the pointer is over the tooltip itself", async () => {
        const { button, tip } = setup();
        await fireEvent.mouseEnter(button);
        await fireEvent.mouseLeave(button);
        await fireEvent.mouseEnter(tip);
        expect(tip.hasAttribute("hidden")).toBe(false);
        await fireEvent.mouseLeave(tip);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.23 keyboard focus shows it; blur hides it", async () => {
        const { button, tip } = setup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((q) => q === ":focus-visible");
        button.focus();
        await flush();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.blur();
        await flush();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.23 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { button, tip } = setup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        await flush();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.24 Escape dismisses it without moving focus; re-entering shows it again", async () => {
        const { button, tip } = setup();
        await fireEvent.mouseEnter(button);
        await fireEvent.keyDown(button, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        await fireEvent.mouseLeave(button);
        await fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.25 it is never shown while the listbox is open", async () => {
        const { button, tip } = setup();
        await fireEvent.mouseEnter(button);
        await fireEvent.click(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
        await fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.26 pointer hover shows it with focus elsewhere; Escape on document.body or another element dismisses it without moving focus", async () => {
        const { button, tip } = setup();
        const other = document.createElement("input");
        document.body.appendChild(other);
        other.focus();
        await fireEvent.mouseEnter(button);
        expect(document.activeElement).not.toBe(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        // fireEvent returns false when preventDefault was called.
        expect(await fireEvent.keyDown(document.body, { key: "Escape" })).toBe(true);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        // Dismissal resets on re-entry; a second dismissal via another element works.
        await fireEvent.mouseLeave(button);
        await fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        await fireEvent.keyDown(other, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        // Other keys do not dismiss.
        await fireEvent.mouseLeave(button);
        await fireEvent.mouseEnter(button);
        await fireEvent.keyDown(document.body, { key: "a" });
        expect(tip.hasAttribute("hidden")).toBe(false);
        other.remove();
    });

    test("§7.26 the document keydown listener exists only while the tooltip is visible, is never doubled, and is removed on hide and on unmount", async () => {
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const keydownAdds = () => add.mock.calls.filter((c) => c[0] === "keydown").length;
        const keydownRemoves = () => remove.mock.calls.filter((c) => c[0] === "keydown").length;
        const { button } = setup();
        const baseAdds = keydownAdds();
        const baseRemoves = keydownRemoves();
        await fireEvent.mouseEnter(button);
        expect(keydownAdds()).toBe(baseAdds + 1);
        await fireEvent.mouseEnter(button); // already visible: no second listener
        expect(keydownAdds()).toBe(baseAdds + 1);
        const handler = add.mock.calls.filter((c) => c[0] === "keydown").at(-1)![1];
        await fireEvent.mouseLeave(button);
        expect(keydownRemoves()).toBe(baseRemoves + 1);
        expect(remove.mock.calls.filter((c) => c[0] === "keydown").at(-1)![1]).toBe(handler);
        // Shown again, then unmounted while visible: the listener goes too.
        await fireEvent.mouseEnter(button);
        expect(keydownAdds()).toBe(baseAdds + 2);
        const second = add.mock.calls.filter((c) => c[0] === "keydown").at(-1)![1];
        expect(remove.mock.calls.some((c) => c[0] === "keydown" && c[1] === second)).toBe(false);
        cleanup();
        expect(remove.mock.calls.some((c) => c[0] === "keydown" && c[1] === second)).toBe(true);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("TextSizePicker — open state and disabled (§open)", () => {
    test("open starts the popup open (aria-expanded) without calling onOpenChange", async () => {
        const onOpenChange = vi.fn();
        render(TextSizePicker, {
            props: { ...{ label: "Text size", sizes: SIZES }, open: true, onOpenChange },
        });
        await flush();
        expect(
            screen.getByRole("button", { name: "Text size" }).getAttribute("aria-expanded"),
        ).toBe("true");
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("onOpenChange fires once for each open and close by the user", async () => {
        const onOpenChange = vi.fn();
        render(TextSizePicker, {
            props: { ...{ label: "Text size", sizes: SIZES }, onOpenChange },
        });
        const button = screen.getByRole("button", { name: "Text size" });
        await fireEvent.click(button);
        await flush();
        expect(onOpenChange).toHaveBeenLastCalledWith(true);
        await fireEvent.click(button);
        await flush();
        expect(onOpenChange).toHaveBeenLastCalledWith(false);
        expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    test("disabled disables the button and it cannot open", async () => {
        const onOpenChange = vi.fn();
        render(TextSizePicker, {
            props: { ...{ label: "Text size", sizes: SIZES }, disabled: true, onOpenChange },
        });
        const button = screen.getByRole("button", { name: "Text size" }) as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        await fireEvent.click(button);
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("disabled closes a popup that was open", async () => {
        render(TextSizePicker, {
            props: { ...{ label: "Text size", sizes: SIZES }, open: true, disabled: true },
        });
        await flush();
        expect(
            screen.getByRole("button", { name: "Text size" }).getAttribute("aria-expanded"),
        ).toBe("false");
    });
});

describe("TextSizePicker — user-chosen small text (tasks.md P96-T40)", () => {
    test("the scale goes down to three user-chosen steps after smallest", () => {
        expect(TEXT_SIZE_STEPS).toEqual([
            "largest",
            "larger",
            "large",
            "normal",
            "small",
            "smaller",
            "smallest",
            "tiny",
            "tinier",
            "tiniest",
        ]);
        expect(USER_CHOSEN_SIZES).toEqual(["tiny", "tinier", "tiniest"]);
    });

    test("a person can choose the smallest step, and it is kept for the next visit", async () => {
        const sizes = [...TEXT_SIZE_STEPS];
        const { unmount } = render(TextSizePicker, {
            props: { label: "Text size", sizes, storageKey: "lily-text-size" },
        });
        await flush();
        await pick("tiniest", sizes);
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("tiniest");
        expect(localStorage.getItem("lily-text-size")).toBe("tiniest");
        unmount();
        document.documentElement.removeAttribute("data-text-size");
        render(TextSizePicker, {
            props: { label: "Text size", sizes, storageKey: "lily-text-size" },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("tiniest");
    });

    test("is never the default: with nothing chosen, the fallback skips the user-chosen steps", async () => {
        // Listed smallest first, so the old fallback (sizes[0]) would have picked "tiniest".
        render(TextSizePicker, {
            props: {
                label: "Text size",
                sizes: ["tiniest", "tinier", "tiny", "smallest", "large"],
            },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("smallest");
        expect(localStorage.length).toBe(0);
    });

    test("'normal' is the default when the scale has no 'medium'", async () => {
        render(TextSizePicker, {
            props: { label: "Text size", sizes: [...TEXT_SIZE_STEPS].reverse() },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("normal");
    });

    test("a scale of user-chosen steps only applies nothing, so the browser's own size stays", async () => {
        render(TextSizePicker, { props: { label: "Text size", sizes: ["tiny", "tinier"] } });
        await flush();
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
    });

    test("an author's defaultValue among the user-chosen steps is refused", () => {
        expect(() =>
            render(TextSizePicker, {
                props: { label: "Text size", sizes: [...TEXT_SIZE_STEPS], defaultValue: "tiny" },
            }),
        ).toThrow(RangeError);
        expect(() => initialSize([...TEXT_SIZE_STEPS], "tiniest")).toThrow(/below 1rem/);
        expect(initialSize([...TEXT_SIZE_STEPS], "smallest")).toBe("smallest");
    });

    test("an explicit bound value of a user-chosen step is the person's own and is applied", async () => {
        render(TextSizePicker, {
            props: { label: "Text size", sizes: [...TEXT_SIZE_STEPS], value: "tinier" },
        });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("tinier");
    });

    test("the step names come from the consumer, never built in", async () => {
        render(TextSizePicker, {
            props: {
                label: "Text size",
                sizes: [...TEXT_SIZE_STEPS],
                sizeLabels: { tiny: "bach iawn", tinier: "llai iawn", tiniest: "lleiaf oll" },
            },
        });
        await flush();
        const names = [...document.querySelectorAll(".text-size-picker-option")].map((o) =>
            o.textContent?.trim(),
        );
        expect(names.slice(-3)).toEqual(["bach iawn", "llai iawn", "lleiaf oll"]);
    });
});
