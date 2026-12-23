import { render } from "@testing-library/svelte";
import { expect, test } from "vitest";
import TextInput from "./TextInput/TextInput.svelte";
import EmailInput from "./EmailInput/EmailInput.svelte";
import SearchInput from "./SearchInput/SearchInput.svelte";
import UrlInput from "./UrlInput/UrlInput.svelte";
import TelInput from "./TelInput/TelInput.svelte";
import FileInput from "./FileInput/FileInput.svelte";
const fields = [
    ["TextInput", TextInput, "text"],
    ["EmailInput", EmailInput, "email"],
    ["SearchInput", SearchInput, "search"],
    ["UrlInput", UrlInput, "url"],
    ["TelInput", TelInput, "tel"],
] as const;
for (const [name, Field, type] of fields) {
    test(name + " keeps its native type when a form builder forwards attributes", () => {
        const { container } = render(Field, {
            props: { label: "Setting", type: type === "text" ? "email" : "text" },
        });
        expect(container.querySelector("input")!.type).toBe(type);
    });
}
test("a blank forwarded label keeps the file field accessible", async () => {
    const { container, rerender } = render(FileInput, {
        props: { label: "Attachment", "aria-label": "  " },
    });
    const field = container.querySelector("input")!;
    expect(field.getAttribute("aria-label")).toBe("Attachment");
    await rerender({ "aria-label": "Report" });
    expect(field.getAttribute("aria-label")).toBe("Report");
});
