import { render, fireEvent } from "@testing-library/react";
import { expect, test } from "vitest";
import DateInput from "./DateInput";
import MonthInput from "./MonthInput";
import WeekInput from "./WeekInput";
import TimeInput from "./TimeInput";
import DateTimeLocalInput from "./DateTimeLocalInput";
import TimePickerInput from "./TimePickerInput";
import ColorInput from "./ColorInput";
import HiddenInput from "./HiddenInput";
import CalendarRangePicker from "./CalendarRangePicker";
import AddressInput from "./AddressInput";

import Input from "./Input";
import TextInput from "./TextInput";
import EmailInput from "./EmailInput";
import SearchInput from "./SearchInput";
import UrlInput from "./UrlInput";
import TelInput from "./TelInput";
import PasswordInput from "./PasswordInput";
import FileInput from "./FileInput";
const fields = [
    ["TextInput", TextInput, "text"],
    ["EmailInput", EmailInput, "email"],
    ["SearchInput", SearchInput, "search"],
    ["UrlInput", UrlInput, "url"],
    ["TelInput", TelInput, "tel"],
    ["PasswordInput", PasswordInput, "password"],
    ["FileInput", FileInput, "file"],
    ["DateInput", DateInput, "date"],
    ["MonthInput", MonthInput, "month"],
    ["WeekInput", WeekInput, "week"],
    ["TimeInput", TimeInput, "time"],
    ["DateTimeLocalInput", DateTimeLocalInput, "datetime-local"],
    ["TimePickerInput", TimePickerInput, "time"],
    ["ColorInput", ColorInput, "color"],
] as const;
for (const [name, Field, type] of fields) {
    test(name + " keeps its native type when attributes are forwarded", () => {
        const { container } = render(
            <Field
                label="Setting"
                type={type === "text" ? "email" : "text"}
            />,
        );
        expect(container.querySelector("input")!.getAttribute("type")).toBe(type);
    });
    test(name + " allows a nonblank override and falls back to its visible label", () => {
        const { container, rerender } = render(
            <Field
                label="Setting"
                aria-label=" "
            />,
        );
        const input = container.querySelector("input")!;
        expect(input.getAttribute("aria-label")).toBe("Setting");
        rerender(
            <Field
                label="Setting"
                aria-label="Preference"
            />,
        );
        expect(input.getAttribute("aria-label")).toBe("Preference");
        rerender(
            <label>
                Choice
                <Field label="  " />
            </label>,
        );
        expect(container.querySelector("input")!.hasAttribute("aria-label")).toBe(false);
    });
}
test("a hidden field remains hidden and submits its value with forwarded attributes", () => {
    const { container } = render(
        <form>
            <HiddenInput
                type="text"
                name="version"
                value="3"
            />
        </form>,
    );
    expect(container.querySelector("input")!.type).toBe("hidden");
    expect(new FormData(container.querySelector("form")!).get("version")).toBe("3");
});
for (const [name, Group] of Object.entries({ AddressInput, CalendarRangePicker })) {
    test(name + " ignores blank overrides and retains a visible heading as its name", () => {
        const { getByRole, rerender } = render(
            <Group
                label="Details"
                aria-label="  "
            >
                Fields
            </Group>,
        );
        const group = getByRole("group", { name: "Details" });
        rerender(
            <Group
                label="Details"
                aria-label="Order"
            >
                Fields
            </Group>,
        );
        expect(getByRole("group", { name: "Order" })).toBe(group);
        rerender(
            <>
                <h2 id="title">My trip</h2>
                <Group
                    label="   "
                    aria-labelledby="title"
                >
                    Fields
                </Group>
            </>,
        );
        expect(getByRole("group", { name: "My trip" }).hasAttribute("aria-label")).toBe(false);
    });
}

test("generic Input retains a custom type and ignores a blank label override", () => {
    const { container } = render(
        <Input
            type="tel"
            label="Number"
            aria-label="  "
        />,
    );
    const field = container.querySelector("input")!;
    expect(field.type).toBe("tel");
    expect(field.getAttribute("aria-label")).toBe("Number");
});

test.each([{ keyCode: 229 }, { repeat: true }])(
    "search ignores a composing or repeated Escape (%o)",
    (props) => {
        const { container } = render(
            <SearchInput
                label="Search"
                defaultValue="Tea"
            />,
        );
        const field = container.querySelector("input")!;
        expect(fireEvent.keyDown(field, { key: "Escape", ...props })).toBe(true);
        expect(field.value).toBe("Tea");
    },
);

test("search inside a disabled fieldset cannot be cleared with Escape", () => {
    const { container } = render(
        <fieldset disabled>
            <SearchInput
                label="Search"
                defaultValue="Tea"
            />
        </fieldset>,
    );
    const field = container.querySelector("input")!;
    fireEvent.keyDown(field, { key: "Escape" });
    expect(field.value).toBe("Tea");
});
