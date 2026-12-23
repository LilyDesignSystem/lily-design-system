import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { expect, test } from "vitest";

const modules = import.meta.glob<{ default: Component<Record<string, unknown>> }>("./*/*.svelte");
const load = async (name: string) => (await modules[`./${name}/${name}.svelte`]()).default;

test.each([
    "SectionNav",
    "SectionList",
    "SectionLink",
    "AddressInput",
    "CalendarRangePicker",
    "DialGroup",
    "ButtonGroup",
    "ToggleGroup",
    "InputGroup",
    "CheckboxGroup",
    "ColorRadioGroup",
    "EmojiCharacterRadioGroup",
    "FiveFaceRatingRadioGroup",
    "FiveStarRatingRadioGroup",
    "NetPromoterScoreRadioGroup",
    "RadioGroup",
    "RedAmberGreenRadioGroup",
    "RedOrangeYellowGreenBlueRadioGroup",
    "DateRange",
    "DateTimeNowInput",
    "ValidationList",
    "ValidationListItem",
])("%s prefers an explicit name but ignores a blank override", async (name) => {
    const Group = await load(name);
    const labels =
        name === "DateRange"
            ? { startLabel: "Start", endLabel: "End" }
            : name === "DateTimeNowInput"
              ? { dateLabel: "Date", timeLabel: "Time", nowLabel: "Now" }
              : {};
    const children = createRawSnippet(() => ({ render: () => "<span>Content</span>" }));
    const { container, rerender } = render(Group, {
        props: { ...labels, label: "Tools", "aria-label": "  ", children },
    });
    const group = container.firstElementChild!;
    expect(group.getAttribute("aria-label")).toBe("Tools");
    await rerender({ "aria-label": "Actions" });
    expect(group.getAttribute("aria-label")).toBe("Actions");
    await rerender({ label: "  ", "aria-label": undefined, "aria-labelledby": "external" });
    expect(group.hasAttribute("aria-label")).toBe(false);
});

test.each([
    "MeasurementInstanceInput",
    "MeasurementSystemInput",
    "MeasurementUnitInput",
    "IbanInput",
    "PostalCodeInput",
    "PasswordInput",
    "NumberInput",
    "RangeInput",
    "ColorInput",
    "DateInput",
    "TimeInput",
    "TimePickerInput",
    "Slider",
    "AngleSliderRangeInput",
    "DateTimeLocalInput",
    "WeekInput",
    "MonthInput",
    "TextInput",
    "EmailInput",
    "SearchInput",
    "TelInput",
    "UrlInput",
    "Input",
    "TextAreaInput",
    "Select",
    "MultiSelect",
    "CheckboxInput",
    "ColorRadioInput",
    "EmojiCharacterRadioInput",
    "FiveFaceRatingRadioInput",
    "FiveStarRatingRadioInput",
    "NetPromoterScoreRadioInput",
    "RadioInput",
    "RedAmberGreenRadioInput",
    "RedOrangeYellowGreenBlueRadioInput",
])("%s preserves its visible name when passed whitespace", async (name) => {
    const Input = await load(name);
    const label = document.createElement("label");
    label.textContent = "Choice";
    document.body.append(label);
    try {
        const { container, rerender } = render(Input, {
            target: label,
            props: {
                label: "  ",
                "aria-label": "  ",
                ...(name === "ColorRadioInput" ? { color: "green" } : {}),
                ...(["Select", "MultiSelect"].includes(name)
                    ? {
                          children: createRawSnippet(() => ({
                              render: () => '<option value="a">Alpha</option>',
                          })),
                      }
                    : {}),
            },
        });
        const input = container.querySelector<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >("input, select, textarea")!;
        expect(input.labels?.[0]).toBe(label);
        expect(input.hasAttribute("aria-label")).toBe(false);
        await rerender({ label: "Name" });
        expect(input.getAttribute("aria-label")).toBe("Name");
        await rerender({ "aria-label": "Override" });
        expect(input.getAttribute("aria-label")).toBe("Override");
    } finally {
        label.remove();
    }
});
