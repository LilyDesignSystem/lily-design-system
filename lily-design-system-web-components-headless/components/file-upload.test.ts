import { afterEach, describe, expect, test, vi } from "vitest";

import { FileUpload } from "./file-upload.js";

if (!customElements.get("lily-file-upload")) {
    customElements.define("lily-file-upload", FileUpload);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

function dragFile(host: Element, type: string) {
    const event = new Event(type, { cancelable: true });
    Object.defineProperty(event, "dataTransfer", {
        value: { types: ["Files"], files: [new File(["x"], "scan.pdf")] },
    });
    host.dispatchEvent(event);
    return event.defaultPrevented;
}

describe("FileUpload", () => {
    test("the custom element itself is the wrapper (self-is-the-wrapper)", () => {
        const host = render('<lily-file-upload label="Upload files"></lily-file-upload>');

        expect(host.className).toBe("file-upload");
    });

    test("renders a button with the label as text and accessible name", () => {
        const host = render('<lily-file-upload label="Upload files"></lily-file-upload>');

        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.getAttribute("aria-label")).toBe("Upload files");
        expect(button.textContent).toBe("Upload files");
        expect(button.type).toBe("button");
    });

    test("renders a hidden file input carrying accept/multiple", () => {
        const host = render(
            '<lily-file-upload label="Upload images" accept="image/*" multiple></lily-file-upload>',
        );

        const input = host.querySelector('input[type="file"]') as HTMLInputElement;
        expect(input.hidden).toBe(true);
        expect(input.accept).toBe("image/*");
        expect(input.multiple).toBe(true);
    });

    test("clicking the button triggers the hidden input", () => {
        const host = render('<lily-file-upload label="Upload files"></lily-file-upload>');
        const input = host.querySelector('input[type="file"]') as HTMLInputElement;
        const clickSpy = vi.spyOn(input, "click");

        host.querySelector("button")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));

        expect(clickSpy).toHaveBeenCalled();
    });

    test("the status span starts with data-file-count=0 and no text", () => {
        const host = render('<lily-file-upload label="Upload files"></lily-file-upload>');

        const status = host.querySelector('[aria-live="polite"]') as HTMLElement;
        expect(status.getAttribute("data-file-count")).toBe("0");
        expect(status.textContent).toBe("");
    });

    test("selecting files updates the status span and dispatches lily-change", () => {
        const host = render('<lily-file-upload label="Upload files"></lily-file-upload>');
        (host as HTMLElement & { selectedLabel: (n: number) => string }).selectedLabel = (n) =>
            n === 1 ? "1 fichier choisi" : `${n} fichiers choisis`;
        const input = host.querySelector('input[type="file"]') as HTMLInputElement;
        const handler = vi.fn();
        host.addEventListener("lily-change", handler);

        const file = new File(["content"], "document.pdf");
        const fileList = {
            0: file,
            length: 1,
            item: (index: number) => (index === 0 ? file : null),
            [Symbol.iterator]: function* () {
                yield file;
            },
        } as unknown as FileList;
        Object.defineProperty(input, "files", { value: fileList, configurable: true });

        input.dispatchEvent(new Event("change", { bubbles: true }));

        const status = host.querySelector('[aria-live="polite"]') as HTMLElement;
        expect(status.getAttribute("data-file-count")).toBe("1");
        expect(status.textContent).toBe("1 fichier choisi");
        expect(handler).toHaveBeenCalledTimes(1);
    });

    test("disabled disables both the button and file input", () => {
        const host = render('<lily-file-upload label="Upload files" disabled></lily-file-upload>');

        expect((host.querySelector("button") as HTMLButtonElement).disabled).toBe(true);
        expect(host.querySelector("input")!.disabled).toBe(true);
    });

    test("disabling during a drag clears the highlight and ignores a late selection", () => {
        const host = render('<lily-file-upload label="Upload" drop-zone></lily-file-upload>');
        const input = host.querySelector("input")!;
        const change = vi.fn();
        host.addEventListener("lily-change", change);
        expect(dragFile(host, "dragover")).toBe(true);
        expect(host.hasAttribute("data-drag-over")).toBe(true);
        host.setAttribute("disabled", "");
        expect(host.hasAttribute("data-drag-over")).toBe(false);
        expect(host.hasAttribute("data-drop-zone")).toBe(true);
        expect(input.disabled).toBe(true);
        expect(dragFile(host, "dragover")).toBe(false);
        expect(dragFile(host, "drop")).toBe(false);
        input.dispatchEvent(new Event("change"));
        expect(change).not.toHaveBeenCalled();
        host.removeAttribute("disabled");
        expect(input.disabled).toBe(false);
        expect(dragFile(host, "drop")).toBe(true);
        expect(change).toHaveBeenCalledOnce();
    });

    test("a drop zone takes dropped files into the same event and count", () => {
        document.body.innerHTML = `<lily-file-upload label="Upload" drop-zone multiple></lily-file-upload>`;
        const host = document.querySelector("lily-file-upload") as HTMLElement & {
            selectedLabel: (n: number) => string;
        };
        host.selectedLabel = (n) => `${n} files`;
        const seen: unknown[] = [];
        host.addEventListener("lily-change", (e) => seen.push((e as CustomEvent).detail.files));
        const file = new File(["x"], "scan.pdf", { type: "application/pdf" });
        const dataTransfer = { types: ["Files"], files: [file] };
        const over = new Event("dragover", { bubbles: true, cancelable: true }) as Event & {
            dataTransfer: unknown;
        };
        over.dataTransfer = dataTransfer;
        host.dispatchEvent(over);
        expect(host.hasAttribute("data-drag-over")).toBe(true);
        const drop = new Event("drop", { bubbles: true, cancelable: true }) as Event & {
            dataTransfer: unknown;
        };
        drop.dataTransfer = dataTransfer;
        host.dispatchEvent(drop);
        expect(seen).toEqual([dataTransfer.files]);
        expect(host.querySelector("[data-file-count]")?.textContent).toBe("1 files");
    });
});

describe("FileUpload follows its attributes (P50-T28)", () => {
    test("shows a change to label, disabled, accept, multiple, drop-zone and class", () => {
        const host = render('<lily-file-upload label="Old"></lily-file-upload>');
        const button = host.querySelector("button") as HTMLButtonElement;
        const input = host.querySelector("input") as HTMLInputElement;
        host.setAttribute("label", "Choose files");
        host.setAttribute("accept", ".pdf");
        host.setAttribute("multiple", "");
        host.setAttribute("disabled", "");
        host.setAttribute("class", "wide");
        expect(host.className).toBe("file-upload wide");
        expect(button.textContent).toBe("Choose files");
        expect(button.getAttribute("aria-label")).toBe("Choose files");
        expect(button.disabled).toBe(true);
        expect(input.accept).toBe(".pdf");
        expect(input.multiple).toBe(true);
        host.removeAttribute("accept");
        expect(input.hasAttribute("accept")).toBe(false);

        host.removeAttribute("disabled");
        const over = () => {
            const event = new Event("dragover", { cancelable: true }) as DragEvent;
            Object.defineProperty(event, "dataTransfer", { value: { types: ["Files"] } });
            host.dispatchEvent(event);
            return event.defaultPrevented;
        };
        expect(over()).toBe(false);
        host.setAttribute("drop-zone", "");
        expect(over()).toBe(true);
        expect(host.hasAttribute("data-drag-over")).toBe(true);
        host.removeAttribute("drop-zone");
        expect(host.hasAttribute("data-drag-over")).toBe(false);
        expect(over()).toBe(false);
    });

    test("a disabled fieldset also prevents file drops", () => {
        const fieldset = render(
            '<fieldset disabled><lily-file-upload label="Upload" drop-zone></lily-file-upload></fieldset>',
        );
        const host = fieldset.querySelector("lily-file-upload")!;
        const change = vi.fn();
        host.addEventListener("lily-change", change);
        for (const type of ["dragover", "drop"]) {
            expect(dragFile(host, type)).toBe(false);
            expect(host.hasAttribute("data-drag-over")).toBe(false);
        }
        expect(change).not.toHaveBeenCalled();
    });

    test("the root has data-drop-zone only with drop-zone, as the other catalogs set it (P96-T76)", () => {
        document.body.innerHTML = '<lily-file-upload label="Files" drop-zone></lily-file-upload>';
        const el = document.querySelector("lily-file-upload")!;
        expect(el.getAttribute("data-drop-zone")).toBe("");
        el.removeAttribute("drop-zone");
        expect(el.hasAttribute("data-drop-zone")).toBe(false);
        el.setAttribute("drop-zone", "");
        expect(el.getAttribute("data-drop-zone")).toBe("");
        document.body.innerHTML = '<lily-file-upload label="Files"></lily-file-upload>';
        expect(document.querySelector("lily-file-upload")!.hasAttribute("data-drop-zone")).toBe(
            false,
        );
    });
});
