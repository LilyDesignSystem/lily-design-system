import type { ComponentType } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Input from "./Input";
import TextInput from "./TextInput";
import TextAreaInput from "./TextAreaInput";
import EmailInput from "./EmailInput";
import PasswordInput from "./PasswordInput";
import TelInput from "./TelInput";
import UrlInput from "./UrlInput";
import SearchInput from "./SearchInput";
import PostalCodeInput from "./PostalCodeInput";
import IbanInput from "./IbanInput";
import DateInput from "./DateInput";
import MonthInput from "./MonthInput";
import TimeInput from "./TimeInput";
import WeekInput from "./WeekInput";
import DateTimeLocalInput from "./DateTimeLocalInput";
import ColorInput from "./ColorInput";
import Slider from "./Slider";
import RangeInput from "./RangeInput";

function checkEditing<Value extends string | number>(
    name: string,
    Field: ComponentType<{ label: string; name: string; defaultValue: Value }>,
    initial: Value,
    edited: string,
) {
    test(`${name} retains native edits through a rerender and restores its default on reset`, () => {
        const view = (label: string) => (
            <form>
                <Field
                    label={label}
                    name="entry"
                    defaultValue={initial}
                />
            </form>
        );
        const { rerender } = render(view("Entry"));
        const input = screen.getByLabelText("Entry") as HTMLInputElement | HTMLTextAreaElement;
        const form = input.form!;
        expect(input.value).toBe(String(initial));
        fireEvent.change(input, { target: { value: edited } });
        rerender(view("Updated entry"));
        expect(screen.getByLabelText("Updated entry")).toBe(input);
        expect(new FormData(form).get("entry")).toBe(edited);
        form.reset();
        expect(input.value).toBe(String(initial));
    });
}

checkEditing("Input", Input, "Old", "New");
checkEditing("TextInput", TextInput, "Start", "Changed");
checkEditing("TextAreaInput", TextAreaInput, "Intro", "Revised");
checkEditing("EmailInput", EmailInput, "a@example.org", "b@example.org");
checkEditing("PasswordInput", PasswordInput, "first", "second");
checkEditing("TelInput", TelInput, "+123", "+321");
checkEditing("UrlInput", UrlInput, "https://example.org/", "https://example.org/help");
checkEditing("SearchInput", SearchInput, "abc", "abcde");
checkEditing("PostalCodeInput", PostalCodeInput, "AB12", "AB13");
checkEditing("IbanInput", IbanInput, "AB123", "AB124");
checkEditing("DateInput", DateInput, "2026-12-18", "2026-12-21");
checkEditing("MonthInput", MonthInput, "2026-12", "2027-01");
checkEditing("TimeInput", TimeInput, "09:15", "10:45");
checkEditing("WeekInput", WeekInput, "2026-W49", "2026-W50");
checkEditing("DateTimeLocalInput", DateTimeLocalInput, "2026-12-20T12:00", "2026-12-21T11:30");
checkEditing("ColorInput", ColorInput, "#123456", "#445566");
checkEditing("Slider", Slider, 20, "30");
checkEditing("RangeInput", RangeInput, 10, "20");
