import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./FileUpload";

function choose(input: HTMLInputElement, count: number) {
    const files = Array.from({ length: count }, (_, i) => new File(["x"], `f${i}.pdf`));
    Object.defineProperty(input, "files", {
        value: Object.assign(files, { item: (i: number) => files[i] ?? null }),
        configurable: true,
    });
    fireEvent.change(input);
}

describe("FileUpload", () => {
    test("renders upload button", () => {
        render(<Subject label="Upload" />);
        expect(screen.getByRole("button", { name: "Upload" })).toBeTruthy();
    });

    test("has hidden file input", () => {
        render(
            <Subject
                label="Upload"
                data-testid="fu"
            />,
        );
        const hidden = screen
            .getByTestId("fu")
            .querySelector("input[type='file']") as HTMLInputElement;
        expect(hidden).toBeTruthy();
        expect(hidden.hidden).toBe(true);
    });

    test("has live region for status", () => {
        render(
            <Subject
                label="Upload"
                data-testid="fu"
            />,
        );
        const live = screen.getByTestId("fu").querySelector("[aria-live='polite']");
        expect(live).toBeTruthy();
    });

    test("supports disabled", () => {
        render(
            <Subject
                label="Upload"
                disabled
            />,
        );
        expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="Upload"
                data-testid="fu"
            />,
        );
        expect(screen.getByTestId("fu")).toBeTruthy();
    });

    test("announces the count in the consumer's words from selectedLabel", async () => {
        const fr = (n: number) => (n === 1 ? "1 fichier choisi" : `${n} fichiers choisis`);
        const { container } = render(
            <Subject
                label="Upload"
                selectedLabel={fr}
            />,
        );
        choose(container.querySelector('input[type="file"]') as HTMLInputElement, 2);
        expect(container.querySelector("[aria-live]")!.textContent!.trim()).toBe(
            "2 fichiers choisis",
        );
    });

    test("without selectedLabel the status stays empty: no English", async () => {
        const { container } = render(<Subject label="Upload" />);
        choose(container.querySelector('input[type="file"]') as HTMLInputElement, 1);
        const status = container.querySelector("[aria-live]")!;
        expect(status.getAttribute("data-file-count")).toBe("1");
        expect(status.textContent!.trim()).toBe("");
    });

    test("a drop zone takes dropped files into the same callback and count", () => {
        const onInputChange = vi.fn();
        const { container } = render(
            <Subject
                label="Upload"
                dropZone
                multiple
                onInputChange={onInputChange}
                selectedLabel={(n: number) => `${n} files`}
            />,
        );
        const root = container.querySelector(".file-upload") as HTMLElement;
        const file = new File(["x"], "scan.pdf", { type: "application/pdf" });
        const dataTransfer = { types: ["Files"], files: [file] as unknown as FileList };
        fireEvent.dragOver(root, { dataTransfer });
        expect(root.hasAttribute("data-drag-over")).toBe(true);
        fireEvent.drop(root, { dataTransfer });
        expect(root.hasAttribute("data-drag-over")).toBe(false);
        expect(onInputChange).toHaveBeenCalledWith(dataTransfer.files);
        expect(root.querySelector("[data-file-count]")?.textContent).toBe("1 files");
    });
});

describe("file drop zone", () => {
    const dataTransfer = {
        types: ["Files"],
        files: [new File(["a"], "a.pdf"), new File(["b"], "b.pdf")],
    };
    test("disabling the zone clears its highlight and disables both controls", () => {
        const view = (disabled: boolean) => (
            <Subject
                label="Attach"
                dropZone
                disabled={disabled}
            />
        );
        const { container, rerender } = render(view(false));
        const zone = container.firstElementChild!;
        fireEvent.dragOver(zone, { dataTransfer });
        expect(zone.hasAttribute("data-drag-over")).toBe(true);
        rerender(view(true));
        expect(zone.hasAttribute("data-drag-over")).toBe(false);
        expect(container.querySelector("input")!.disabled).toBe(true);
        rerender(view(false));
        expect(zone.hasAttribute("data-drag-over")).toBe(false);
    });
    test("a disabled fieldset also blocks drops and synthetic file changes", () => {
        const change = vi.fn();
        const { container } = render(
            <fieldset disabled>
                <Subject
                    label="Attach"
                    dropZone
                    onInputChange={change}
                />
            </fieldset>,
        );
        const zone = container.querySelector(".file-upload")!;
        fireEvent.dragOver(zone, { dataTransfer });
        fireEvent.drop(zone, { dataTransfer });
        choose(container.querySelector("input")!, 1);
        expect(change).not.toHaveBeenCalled();
        expect(zone.hasAttribute("data-drag-over")).toBe(false);
    });
    test("consumer handlers run once and can cancel the drop while clearing its highlight", () => {
        const change = vi.fn();
        const drop = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
        const over = vi.fn();
        const { container } = render(
            <Subject
                label="Attach"
                dropZone
                onDrop={drop}
                onDragOver={over}
                onInputChange={change}
            />,
        );
        const zone = container.firstElementChild!;
        fireEvent.dragOver(zone, { dataTransfer });
        expect(over).toHaveBeenCalledOnce();
        expect(zone.hasAttribute("data-drag-over")).toBe(true);
        fireEvent.drop(zone, { dataTransfer });
        expect(drop).toHaveBeenCalledOnce();
        expect(zone.hasAttribute("data-drag-over")).toBe(false);
        expect(change).not.toHaveBeenCalled();
    });
    test("the highlight survives movement to a child but clears on a non-file drag", () => {
        const { container } = render(
            <Subject
                label="Attach"
                dropZone
            />,
        );
        const zone = container.firstElementChild!;
        fireEvent.dragOver(zone, { dataTransfer });
        fireEvent(
            zone,
            new MouseEvent("dragleave", {
                bubbles: true,
                relatedTarget: screen.getByRole("button"),
            }),
        );
        expect(zone.hasAttribute("data-drag-over")).toBe(true);
        fireEvent.dragOver(zone, { dataTransfer: { types: ["text/plain"] } });
        expect(zone.hasAttribute("data-drag-over")).toBe(false);
    });
    test("single-file mode keeps only the first file without a DataTransfer constructor", () => {
        vi.stubGlobal("DataTransfer", undefined);
        try {
            const change = vi.fn();
            const { container } = render(
                <Subject
                    label="Attach"
                    dropZone
                    onInputChange={change}
                />,
            );
            fireEvent.drop(container.firstElementChild!, { dataTransfer });
            const files: FileList = change.mock.calls[0][0];
            expect(files).toHaveLength(1);
            expect(files.item(0)).toBe(dataTransfer.files[0]);
            expect(files.item(1)).toBeNull();
            expect(
                container.querySelector("[data-file-count]")?.getAttribute("data-file-count"),
            ).toBe("1");
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
