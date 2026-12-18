// A label pack's words on the real components (tasks.md P86-T11): each helper's result spreads onto the props as they are
// named, so a renamed prop fails here (and in svelte-check) rather than in an app.
import { fireEvent, render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import {
    comboboxMessages,
    dateFieldMessages,
    fileUploadMessages,
    paginationMessages,
    passwordToggleMessages,
    type LabelPack,
} from "../../shared/label-pack";
import welsh from "../../shared/label-packs/cy-001.json";
import Combobox from "./Combobox/Combobox.svelte";
import DateField from "./DateField/DateField.svelte";
import FileUpload from "./FileUpload/FileUpload.svelte";
import PaginationNav from "./PaginationNav/PaginationNav.svelte";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv/PasswordInputOrTextInputDiv.svelte";

const cy = welsh as LabelPack;
const children = createRawSnippet(() => ({ render: () => "<span></span>" }));

describe("a label pack's words on the components", () => {
    test("DateField names its three parts", () => {
        const { dayLabel, monthLabel, yearLabel } = dateFieldMessages(cy);
        render(DateField, {
            label: "Dyddiad geni",
            dayLabel,
            monthLabel,
            yearLabel: yearLabel ?? "",
        });
        for (const name of ["Diwrnod", "Mis", "Blwyddyn"])
            expect(screen.getByLabelText(name)).toBeInstanceOf(HTMLInputElement);
    });

    test("FileUpload says how many files are chosen", async () => {
        const { container } = render(FileUpload, {
            label: "Dewis ffeiliau",
            multiple: true,
            ...fileUploadMessages(cy),
        });
        const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
        Object.defineProperty(input, "files", { value: [new File([], "a"), new File([], "b")] });
        await fireEvent.change(input);
        expect(container.textContent).toContain("Ffeiliau a ddewiswyd: 2");
    });

    test("Combobox says how many results there are, and when there are none", async () => {
        const props = {
            label: "Chwilio",
            open: true,
            statusDelay: 0,
            children,
            ...comboboxMessages(cy),
        };
        const { container, rerender } = render(Combobox, { ...props, resultCount: 3 });
        await expect.poll(() => container.textContent).toContain("Canlyniadau: 3");
        await rerender({ ...props, resultCount: 0 });
        await expect.poll(() => container.textContent).toContain("Dim canlyniadau");
    });

    test("the password toggle and the pagination landmark are named", () => {
        render(PasswordInputOrTextInputDiv, {
            label: "Cyfrinair",
            toggleLabel: passwordToggleMessages(cy).toggleLabel ?? "",
        });
        expect(screen.getByRole("button", { name: "Dangos y cyfrinair" })).toBeTruthy();
        const { label = "" } = paginationMessages(cy);
        render(PaginationNav, { label, children });
        expect(label).not.toBe("");
        expect(screen.getByRole("navigation", { name: label })).toBeTruthy();
    });
});
