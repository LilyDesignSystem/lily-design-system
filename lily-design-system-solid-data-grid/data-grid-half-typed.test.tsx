// A browser reports a half-typed number ("-", "1e", "1.") as blank. Writing that blank back wipes what was typed.
import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { afterEach, expect, test } from "vitest";
import DataGrid from "./DataGrid";

afterEach(() => cleanup());

test("a half-typed number stays in the cell editor", () => {
    const { container } = render(() => (
        <DataGrid
            label="G"
            labels={{} as never}
            columns={
                [
                    {
                        id: "n",
                        header: "N",
                        type: "number",
                        editable: true,
                        editor: "number",
                        value: (row: { n: number }) => row.n,
                    },
                ] as never
            }
            rows={[{ id: "a", n: 1 }] as never}
            rowId={(row) => (row as { id: string }).id}
            onCellEdit={() => {}}
        />
    ));
    flush();
    fireEvent.dblClick(container.querySelector("tbody td")!);
    flush();
    const input = container.querySelector<HTMLInputElement>("tbody input")!;
    expect(input.type).toBe("number");
    expect(input.value).toBe("1");

    const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;
    const writes: string[] = [];
    native.set!.call(input, "");
    Object.defineProperty(input, "value", {
        configurable: true,
        get: () => native.get!.call(input),
        set: (value: string) => {
            writes.push(value);
            native.set!.call(input, value);
        },
    });
    fireEvent.input(input);
    flush();
    expect(writes).toEqual([]);
    // Escape and reopening still shows what the row holds.
    fireEvent.keyDown(input, { key: "Escape" });
    flush();
    fireEvent.dblClick(container.querySelector("tbody td")!);
    flush();
    expect(container.querySelector<HTMLInputElement>("tbody input")!.value).toBe("1");
});
