// Translated dialogs while they are open (tasks.md P86-T11, the Roadmaps review of bilingual services). A Welsh or English
// toggle can change every word of a dialog the person is using. In a real browser, for each dialog: it stays the same open
// element (a re-render must not close it: Dialog re-applies its attributes on every update), the control that had focus
// keeps it, its name and the dialog's name are the new locale's, `lang` follows, and text typed into a field survives.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import TranslatedDialogsFixture from "./TranslatedDialogsFixture.svelte";

type Kind =
    | "dialog"
    | "alert-dialog"
    | "timeout-dialog"
    | "popconfirm-dialog"
    | "file-dialog"
    | "drawer"
    | "sheet"
    | "slide-out-drawer"
    | "lightbox-dialog";

type Exports = { setLocale(locale: "en" | "cy"): void; closeCount(): number };
let mounted: Record<string, unknown> | undefined;

afterEach(async () => {
    if (mounted) await unmount(mounted);
    mounted = undefined;
    (document.activeElement as HTMLElement | null)?.blur();
});

function show(kind: Kind): Exports {
    const app = mount(TranslatedDialogsFixture, { target: document.body, props: { kind } });
    mounted = app;
    flushSync();
    return app as unknown as Exports;
}

/** The accessible name a dialog or button is given: aria-label, else the text of aria-labelledby, else its text. */
function nameOf(element: Element): string {
    const label = element.getAttribute("aria-label");
    if (label) return label;
    const by = element.getAttribute("aria-labelledby");
    if (by)
        return by
            .split(" ")
            .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
            .join(" ");
    return element.textContent?.trim() ?? "";
}

function root(kind: Kind): HTMLElement {
    const found = document.querySelector<HTMLElement>(`.${kind}`);
    if (!found) throw new Error(`no .${kind}`);
    return found;
}

// The control each dialog's test focuses: the second of two, so focus that fell back to the first would show.
const FOCUS: Record<Kind, string> = {
    dialog: "#confirm",
    "alert-dialog": "#confirm",
    "timeout-dialog": "#confirm",
    "popconfirm-dialog": ".popconfirm-dialog-confirm",
    "file-dialog": "#confirm",
    drawer: "#confirm",
    sheet: "#confirm",
    "slide-out-drawer": "#confirm",
    "lightbox-dialog": ".lightbox-dialog-next",
};

const NAMES = {
    en: {
        name: "Confirm your appointment",
        control: { "lightbox-dialog": "Next image", "timeout-dialog": "Stay signed in" } as Partial<
            Record<Kind, string>
        >,
        confirm: "Confirm",
    },
    cy: {
        name: "Cadarnhewch eich apwyntiad",
        control: {
            "lightbox-dialog": "Delwedd nesaf",
            "timeout-dialog": "Aros wedi mewngofnodi",
        } as Partial<Record<Kind, string>>,
        confirm: "Cadarnhau",
    },
};
const controlName = (kind: Kind, locale: "en" | "cy") =>
    NAMES[locale].control[kind] ?? NAMES[locale].confirm;

const MODAL: Kind[] = [
    "dialog",
    "alert-dialog",
    "timeout-dialog",
    "file-dialog",
    "drawer",
    "sheet",
    "slide-out-drawer",
    "lightbox-dialog",
];
const KINDS: Kind[] = [...MODAL, "popconfirm-dialog"];

describe.each(KINDS)("%s, switched from English to Welsh while open", (kind) => {
    test("stays the same open element, and the focused control keeps focus with its new name", async () => {
        const app = show(kind);
        const dialog = root(kind);
        if (MODAL.includes(kind)) await expect.poll(() => dialog.matches(":modal")).toBe(true);
        expect(nameOf(dialog)).toBe(NAMES.en.name);

        const control = dialog.querySelector<HTMLElement>(FOCUS[kind]);
        if (!control) throw new Error(`no ${FOCUS[kind]} in ${kind}`);
        control.focus();
        expect(document.activeElement).toBe(control);
        expect(nameOf(control)).toBe(controlName(kind, "en"));

        app.setLocale("cy");
        flushSync();

        expect(root(kind)).toBe(dialog);
        if (MODAL.includes(kind)) expect(dialog.matches(":modal")).toBe(true);
        expect(dialog.getAttribute("lang")).toBe("cy");
        expect(nameOf(dialog)).toBe(NAMES.cy.name);
        expect(document.activeElement).toBe(control);
        expect(nameOf(control)).toBe(controlName(kind, "cy"));
        expect(app.closeCount()).toBe(0);

        app.setLocale("en");
        flushSync();
        expect(root(kind)).toBe(dialog);
        expect(document.activeElement).toBe(control);
        expect(nameOf(control)).toBe(controlName(kind, "en"));
        expect(app.closeCount()).toBe(0);
    });
});

describe.each(["dialog", "file-dialog", "drawer", "sheet", "slide-out-drawer"] as const)(
    "%s, with text typed in a field",
    (kind) => {
        test("the field keeps focus, its text and caret, and is named in Welsh", async () => {
            const app = show(kind);
            const field = root(kind).querySelector<HTMLInputElement>("#note");
            if (!field) throw new Error("no #note");
            field.focus();
            await userEvent.keyboard("Ward 7");
            field.setSelectionRange(2, 2);

            app.setLocale("cy");
            flushSync();

            expect(document.activeElement).toBe(field);
            expect(field.value).toBe("Ward 7");
            expect(field.selectionStart).toBe(2);
            expect(field.labels?.[0]?.textContent).toBe("Nodyn i'r clinig");
            expect(app.closeCount()).toBe(0);
        });
    },
);
