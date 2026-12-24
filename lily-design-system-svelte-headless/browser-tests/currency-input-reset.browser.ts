import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import CurrencyInput from "../components/CurrencyInput/CurrencyInput.svelte";

test("currency range validation follows a shadow form through cancelled and immediate edits", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    const form = root.appendChild(document.createElement("form"));
    form.id = "payment";
    const target = root.appendChild(document.createElement("div"));
    const app = mount(CurrencyInput, {
        target,
        props: {
            label: "Amount",
            name: "amount",
            form: form.id,
            value: 12.5,
            locale: "fr-FR",
            currencyCode: "EUR",
            max: 20,
            maxError: "Too high",
        },
    });
    try {
        flushSync();
        const input = target.querySelector("input")!;
        const edit = (text: string) => {
            input.value = text;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            flushSync();
        };
        const settled = () =>
            new Promise<void>((resolve) => setTimeout(() => setTimeout(resolve, 0), 0));
        edit("99,5");
        expect(input.validationMessage).toBe("Too high");
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await settled();
        expect(form.checkValidity()).toBe(false);
        expect(new FormData(form).get("amount")).toBe("99,5");
        form.reset();
        await settled();
        expect(input.validationMessage).toBe("");
        expect(form.checkValidity()).toBe(true);
        expect(new FormData(form).get("amount")).toBe("12,5");
        form.reset();
        edit("31,25");
        await settled();
        expect(new FormData(form).get("amount")).toBe("31,25");
        expect(input.validationMessage).toBe("Too high");
    } finally {
        await unmount(app);
        host.remove();
    }
});
