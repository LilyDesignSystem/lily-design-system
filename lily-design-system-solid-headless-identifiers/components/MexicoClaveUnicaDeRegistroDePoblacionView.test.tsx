import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./MexicoClaveUnicaDeRegistroDePoblacionView";

describe("MexicoClaveUnicaDeRegistroDePoblacionView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Clave Única de Registro de Población (CURP)"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".mexico-clave-unica-de-registro-de-poblacion-view",
        ) as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain(
            "mexico-clave-unica-de-registro-de-poblacion-view",
        );
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Clave Única de Registro de Población (CURP)"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".mexico-clave-unica-de-registro-de-poblacion-view",
        ) as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Clave Única de Registro de Población (CURP)" />);

        const el = document.querySelector(
            ".mexico-clave-unica-de-registro-de-poblacion-view",
        ) as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Clave Única de Registro de Población (CURP)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
