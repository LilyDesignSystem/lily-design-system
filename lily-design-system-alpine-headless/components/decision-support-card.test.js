// decision-support-card.test.js
// DecisionSupportCard component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.decision-support-card");

describe("DecisionSupportCard", () => {
    it("renders the element with its base class", async () => {
        await mount("decision-support-card");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("decision-support-card")).toBe(true);
    });

    it("uses the div element", async () => {
        await mount("decision-support-card");
        expect(el().tagName.toLowerCase()).toBe("div");
    });
    it("keyboard suggestions and required dismissal submit only an offered reason", async () => {
        await mount("decision-support-card");
        const card = el();
        const { default: userEvent } = await import("@testing-library/user-event");
        const form = card.querySelector("form");
        const select = form.querySelector("select");
        const suggest = vi.fn();
        const button = card.querySelector(".decision-support-card-suggestion");
        button.addEventListener("click", suggest);
        const submissions = [];
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            submissions.push(new FormData(form).get("overrideReason"));
        });
        const user = userEvent.setup();
        card.querySelector("a").focus();
        await user.tab();
        expect(document.activeElement).toBe(button);
        await user.keyboard("{Enter} ");
        expect(suggest).toHaveBeenCalledTimes(2);
        await user.tab();
        expect(document.activeElement).toBe(select);
        await user.tab();
        await user.keyboard("{Enter}");
        expect(submissions).toEqual([]);
        await user.selectOptions(select, "error");
        await user.tab();
        await user.keyboard(" ");
        expect(submissions).toEqual(["error"]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        expect(select.value).toBe("error");
        form.reset();
        expect(form.checkValidity()).toBe(false);
        expect(select.value).toBe("");
    });
});
