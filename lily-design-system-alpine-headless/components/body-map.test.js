// body-map.test.js
// BodyMap component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("fieldset.body-map");

describe("BodyMap", () => {
    it("renders the element with its base class", async () => {
        await mount("body-map");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("body-map")).toBe(true);
    });

    it("uses the fieldset element", async () => {
        await mount("body-map");
        expect(el().tagName.toLowerCase()).toBe("fieldset");
    });
    it("Tab and Space choose multiple regions and respect cancelled resets", async () => {
        await mount("body-map");
        const form = document.createElement("form");
        document.body.append(form);
        form.append(el());
        const [head, chest] = form.querySelectorAll("input");
        const { default: userEvent } = await import("@testing-library/user-event");
        const user = userEvent.setup();
        await user.tab();
        expect(document.activeElement).toBe(head);
        await user.keyboard(" ");
        await user.tab();
        expect(document.activeElement).toBe(chest);
        await user.keyboard(" ");
        expect(new FormData(form).getAll("sites")).toEqual(["head", "chest"]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        expect(chest.checked).toBe(true);
        form.reset();
        expect(new FormData(form).has("sites")).toBe(false);
    });
});
