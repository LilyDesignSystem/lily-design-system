import { describe, expect, test } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Roadmap from "./examples/roadmap.svelte";
import CallerOwned from "./examples/caller-owned-dialog.svelte";
import Centred from "./examples/centred-dialog.svelte";

describe("the roadmap example", () => {
    test("edits product details, keeps the retired family, and stages only what changed", async () => {
        const user = userEvent.setup();
        render(Roadmap);
        await user.click(screen.getByRole("button", { name: "Edit product details" }));
        const family = screen.getByRole("combobox", { name: "Family" }) as HTMLSelectElement;
        expect(family.selectedOptions[0].textContent).toBe(
            "A family no longer listed (retired-family)",
        );
        await user.click(screen.getByRole("checkbox", { name: "Betsi Cadwaladr" }));
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(screen.getByRole("status").textContent).toBe(
            JSON.stringify({ organisations: "betsi-cadwaladr\ncardiff-and-vale" }),
        );
    });
});

describe("the dialog parts examples (P96-T21)", () => {
    test("a caller-owned dialog: named by its heading, the form's actions as its footer, Escape asks to close", async () => {
        const user = userEvent.setup();
        render(CallerOwned);
        const opener = screen.getByRole("button", { name: "Edit product" });
        await user.click(opener);
        const dialog = screen.getByRole("dialog", { name: "Edit product" });
        expect(dialog.classList.contains("dialog")).toBe(true);
        expect(dialog.querySelector("form.record-editor .record-editor-actions")).not.toBeNull();
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Product name" }));
        await user.type(document.activeElement as HTMLElement, "Records");
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(screen.getByRole("status").textContent).toBe(JSON.stringify({ title: "Records" }));
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(document.activeElement).toBe(opener);
        await user.click(opener);
        await fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("RecordEditorDialog centred: heading, close, body and a footer outside the body", async () => {
        const user = userEvent.setup();
        render(Centred);
        await user.click(screen.getByRole("button", { name: "Edit product" }));
        const dialog = screen.getByRole("dialog", { name: "Edit product" });
        const part = (name: string) => dialog.querySelector(`.record-editor-dialog-${name}`);
        expect(part("heading")?.textContent).toBe("Edit product");
        expect(part("close")?.getAttribute("aria-label")).toBe("Close");
        expect(part("body")?.querySelector("form.record-editor")).not.toBeNull();
        const footer = part("actions")!;
        expect(part("body")?.contains(footer)).toBe(false);
        expect(footer.textContent).toContain("Archive this product");
        await user.click(screen.getByRole("button", { name: "Done" }));
        const name = screen.getByRole("textbox", { name: "Product name" });
        expect(document.activeElement).toBe(name);
        expect(name.getAttribute("aria-invalid")).toBe("true");
        await user.click(screen.getByRole("button", { name: "Archive this product" }));
        expect(screen.getByRole("status").textContent).toBe("archive");
    });
});
