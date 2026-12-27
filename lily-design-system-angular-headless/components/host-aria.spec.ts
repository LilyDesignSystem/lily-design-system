// ARIA written on a component's tag reaches the element inside (tasks.md P85-T37). Angular passes no attributes on from the
// host, where they name and describe nothing; the missing-name warning even counted aria-label there as a name.
import { Component, reflectComponentType, type Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const modules = import.meta.glob(["./*.ts", "!./*.spec.ts", "!./*.stories.ts"], {
    eager: true,
}) as Record<string, Record<string, Type<unknown>>>;

/** Every component with an input of this name, so a new one is tested without being listed. */
const taking = (attribute: string): string[] =>
    Object.entries(modules)
        .map(([path, module]) => [path.slice(2, -3), module] as const)
        .filter(([name, module]) => {
            const mirror =
                typeof module[name] === "function" ? reflectComponentType(module[name]) : null;
            return mirror?.inputs.some((input) => input.templateName === attribute);
        })
        .map(([name]) => name);

/** What some components cannot do without, as an app writes it. */
const REQUIRED: Record<string, string> = {
    ClipboardCopyButton: 'text="A1"',
    CurrencyInput: 'currencyCode="EUR"',
    DateField: 'label="Date" yearLabel="Year" monthLabel="Month" dayLabel="Day"',
    DateTimeNowInput: 'dateLabel="Date" timeLabel="Time" nowLabel="Now"',
    Drawer: '[open]="true"',
    Expander: '[expanded]="true"',
    FileTree: 'label=""',
    InlineEditForm: '[editing]="true"',
    InputWithMask: 'mask="(___) ___-____"',
    LightboxDialog: '[open]="true"',
    OneTimePasswordInput: '[length]="6"',
    PasswordInputOrTextInputDiv: 'toggleLabel="Show"',
    ScrollerVideo: 'src="a.mp4" alt="A ward"',
    Sheet: '[open]="true"',
    SlideOutDrawer: '[open]="true"',
    TextAreaInputWithCharacterCounter: '[maxLength]="10" counterTemplate="{remaining}"',
    TextInputWithSearch: 'inputLabel="Words" searchLabel="Search"',
    Thinking: 'label="Thinking"',
    TimerButton: '[duration]="10"',
    VideoPlayer: 'src="a.mp4"',
    WheelPicker: '[options]="[]"',
};

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});

async function show(name: string, attributes: string): Promise<Element> {
    const subject = modules[`./${name}.ts`]![name]!;
    const tag = reflectComponentType(subject)!.selector;
    const App = Component({
        template: `<${tag} ${REQUIRED[name] ?? ""} ${attributes}></${tag}>`,
        imports: [subject],
    })(class {});
    const fixture = TestBed.createComponent(App);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return document.querySelector(tag)!;
}

test("the lists are not empty", () => {
    expect(taking("aria-label").length).toBeGreaterThan(110);
    expect(taking("aria-describedby").length).toBeGreaterThan(45);
});

describe.each(taking("aria-label"))("%s", (name) => {
    test("aria-label goes on the element inside, and nobody is warned", async () => {
        const host = await show(name, 'aria-label="Ward"');
        expect(host.hasAttribute("aria-label")).toBe(false);
        expect(host.querySelector('[aria-label="Ward"]')).not.toBeNull();
        expect(warn.mock.calls.flat().join(" ")).not.toContain(`${name} has no accessible name`);
    });
});

describe.each(taking("aria-describedby"))("%s", (name) => {
    test("aria-describedby and aria-invalid go on the control inside", async () => {
        const host = await show(name, 'aria-describedby="hint error" aria-invalid="true"');
        expect(host.matches("[aria-describedby], [aria-invalid]")).toBe(false);
        // The caller's ids stay together; a component may add an id of its own, such as a character counter's.
        const control = host.querySelector('[aria-describedby*="hint error"]')!;
        const controls =
            "input, select, textarea, fieldset, button[role=combobox], button.editable-button";
        expect(control.matches(controls)).toBe(true);
        // Editable shows a button until it is edited, and that button takes no error state, as in the other catalogs.
        const invalid = control.matches(".editable-button") ? null : "true";
        expect(control.getAttribute("aria-invalid")).toBe(invalid);
    });
});
