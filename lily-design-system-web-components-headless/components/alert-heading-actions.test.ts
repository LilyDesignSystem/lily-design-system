// Alert heading level and actions from the Roadmaps integration (tasks.md P85-T7, finding 21): a first-load panel needs a
// real heading, and a refresh warning a retry action under the message.
import { afterEach, describe, expect, test } from "vitest";
import { Alert } from "./alert.js";

if (!customElements.get("lily-alert")) customElements.define("lily-alert", Alert);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("Alert (P85-T7)", () => {
    test("heading-level renders a real heading, and a change of level replaces it", async () => {
        document.body.innerHTML =
            '<lily-alert heading="Could not load" heading-level="2">Try again.</lily-alert>';
        const alert = document.querySelector("lily-alert")!;
        expect(alert.querySelector("h2.alert-heading")!.textContent).toBe("Could not load");
        alert.setAttribute("heading-level", "3");
        await Promise.resolve(); // attribute changes are shown in a microtask
        expect(alert.querySelector("h2")).toBeNull();
        expect(alert.querySelector("h3.alert-heading")!.textContent).toBe("Could not load");
        alert.removeAttribute("heading-level");
        await Promise.resolve();
        expect(alert.querySelector("h3")).toBeNull();
        expect(alert.querySelector("p > strong")!.textContent).toBe("Could not load");
        expect(alert.querySelectorAll("p, h1, h2, h3, h4, h5, h6")).toHaveLength(1);
    });

    test("an invalid heading-level keeps <p><strong>", () => {
        document.body.innerHTML =
            '<lily-alert heading="Saved" heading-level="7">Done.</lily-alert>';
        expect(document.querySelector("lily-alert p > strong")!.textContent).toBe("Saved");
    });
});
