import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("text-input-with-search", () => {
    it("renders an input[type=search] and a submit button", () => {
        const { document } = render("text-input-with-search", {
            id: "q",
            name: "q",
            label: "Search",
        });
        const input = document.querySelector("input.text-input-with-search-input");
        expect(input.getAttribute("type")).toBe("search");
        expect(input.getAttribute("aria-label")).toBe("Search");
        const btn = document.querySelector("button.text-input-with-search-button");
        expect(btn).toBeTruthy();
        expect(btn.getAttribute("type")).toBe("submit");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("text-input-with-search", {});
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

it("the server form validates the required query for Enter and the named submit button", async () => {
    const { document } = render("text-input-with-search", {
        id: "lookup",
        name: "q",
        label: "Search",
        inputLabel: "Terms",
        searchLabel: "Find",
        required: true,
    });
    const form = document.body.appendChild(document.createElement("form"));
    form.append(document.querySelector("#lookup"));
    const input = form.querySelector("input");
    const button = form.querySelector("button");
    expect(button.getAttribute("aria-label")).toBe("Find");
    expect(input.getAttribute("aria-label")).toBe("Terms");
    const submitted = [];
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submitted.push([event.submitter, new document.defaultView.FormData(form).get("q")]);
    });
    const user = userEvent.setup({ document });
    input.focus();
    await user.keyboard("{Enter}");
    expect(submitted).toEqual([]);
    await user.type(input, "café{Enter}");
    await user.tab();
    await user.keyboard(" ");
    expect(submitted).toEqual([
        [button, "café"],
        [button, "café"],
    ]);
});

it("puts name and form on the control, so a form submits it (tasks.md P96-T58)", () => {
    const { document } = render("text-input-with-search", { name: "n", form: "owner" });
    const control = document.querySelector("input, textarea");
    expect(control.getAttribute("name")).toBe("n");
    expect(control.getAttribute("form")).toBe("owner");
});
