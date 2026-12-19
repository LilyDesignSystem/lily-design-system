// aria-labelledby on a component's tag names the element inside (tasks.md P85-T37). Angular passes no attributes on from the
// host, so it named nothing there, and the missing-name warning counted it as a name.
import { Component, reflectComponentType, type Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const NAMES = [
    "AccordionCheckbox",
    "AddressInput",
    "Autosuggest",
    "BodyMap",
    "BreadcrumbNav",
    "ChatNav",
    "ClipboardCopyButton",
    "Combobox",
    "Command",
    "ContextMenu",
    "CookieBanner",
    "DateField",
    "DateRange",
    "DateTimeNowInput",
    "Dial",
    "Dialog",
    "Drawer",
    "DropdownMenu",
    "Editable",
    "Expander",
    "FileDialog",
    "FileTree",
    "GoToNextSection",
    "GoToPreviousSection",
    "GoToTop",
    "HorizontalScroller",
    "InlineEditForm",
    "LightboxDialog",
    "Listbox",
    "MedicalBanner",
    "Menu",
    "MenuBar",
    "MultiSelectWithExtras",
    "NestNav",
    "NumericRatingScalePicker",
    "PageFeedback",
    "PaginationList",
    "PaginationNav",
    "PasswordInputOrTextInputDiv",
    "PinInputDiv",
    "Popover",
    "Popup",
    "QuantityInputDiv",
    "ScrollArea",
    "ScrollBar",
    "ScrollerVideo",
    "SegmentGroup",
    "SelectWithExtras",
    "SharePage",
    "Sheet",
    "SlideOutDrawer",
    "SliderButton",
    "SortableList",
    "SplitButton",
    "Splitter",
    "SwitchButton",
    "TabBar",
    "TagInputDiv",
    "TaskBar",
    "TextAreaInputWithCharacterCounter",
    "TextInputWithSearch",
    "Thinking",
    "TileMap",
    "TimerButton",
    "ToolBar",
    "Tooltip",
    "TreeMenu",
    "TreeNav",
    "VideoPlayer",
    "WheelPicker",
];

/** What some components cannot do without, as an app writes it. */
const REQUIRED: Record<string, string> = {
    ClipboardCopyButton: 'text="A1"',
    DateField: 'label="Date" yearLabel="Year" monthLabel="Month" dayLabel="Day"',
    DateTimeNowInput: 'dateLabel="Date" timeLabel="Time" nowLabel="Now"',
    Drawer: '[open]="true"',
    Expander: '[expanded]="true"',
    FileTree: 'label=""',
    InlineEditForm: '[editing]="true"',
    LightboxDialog: '[open]="true"',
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

const modules = import.meta.glob(["./*.ts", "!./*.spec.ts", "!./*.stories.ts"], {
    eager: true,
}) as Record<string, Record<string, Type<unknown>>>;

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});
const warnings = () => warn.mock.calls.flat().join(" ");

async function show(name: string, attributes: string): Promise<Element> {
    const subject = modules[`./${name}.ts`]![name]!;
    const tag = reflectComponentType(subject)!.selector;
    const App = Component({
        template: `<h2 id="heading">Ward</h2><${tag} ${REQUIRED[name] ?? ""} ${attributes}></${tag}>`,
        imports: [subject],
    })(class {});
    const fixture = TestBed.createComponent(App);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return document.querySelector(tag)!;
}

describe.each(NAMES)("%s", (name) => {
    test("aria-labelledby goes on the element inside, with no aria-label and no warning", async () => {
        const host = await show(name, 'aria-labelledby="heading"');
        expect(host.hasAttribute("aria-labelledby")).toBe(false);
        const named = [...host.querySelectorAll('[aria-labelledby~="heading"]')];
        expect(named.length).toBeGreaterThan(0);
        for (const element of named) expect(element.hasAttribute("aria-label")).toBe(false);
        expect(warnings()).not.toContain(`${name} has no accessible name`);
    });
});

test("Editable's button is named by its value, then the visible text", async () => {
    const host = await show("Editable", 'aria-labelledby="heading" value="Ward 4"');
    const button = host.querySelector("button")!;
    expect(button.getAttribute("aria-labelledby")).toBe(`${button.id} heading`);
    expect(button.hasAttribute("aria-label")).toBe(false);
});

test("Expander's button keeps its own visible label", async () => {
    const host = await show("Expander", 'label="Details" aria-labelledby="heading"');
    expect(host.querySelector("button")!.hasAttribute("aria-labelledby")).toBe(false);
});
