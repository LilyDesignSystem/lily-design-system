// TagInputDiv's parse: several tags from one Enter or one paste, as Svelte's (tasks.md P85-T9, P96-T64).
import { fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import TagInputDiv from "./TagInputDiv";

const commas = (text: string) => text.split(",");

function setup(start: string, refused: string[] = [], parse: typeof commas | undefined = commas) {
    const onAdd = vi.fn((tag: string) => !refused.includes(tag));
    function Page() {
        const [value, setValue] = useState(start);
        return (
            <TagInputDiv
                label="Wards"
                value={value}
                onChange={setValue}
                onAdd={onAdd}
                parse={parse}
            />
        );
    }
    render(<Page />);
    const field = document.querySelector("input")!;
    const paste = (text: string) =>
        fireEvent.paste(field, { clipboardData: { getData: () => text } });
    return { field, paste, added: () => onAdd.mock.calls.map(([tag]) => tag) };
}

describe("TagInputDiv parse", () => {
    test("Enter adds every tag and clears the field", () => {
        const { field, added } = setup("a, b ,,c");
        fireEvent.keyDown(field, { key: "Enter" });
        expect(added()).toEqual(["a", "b", "c"]);
        expect(field.value).toBe("");
    });

    test("Enter keeps only the rejected tags, as they were typed", () => {
        const { field } = setup("a, b ,c,d", ["b", "d"]);
        fireEvent.keyDown(field, { key: "Enter" });
        expect(field.value).toBe("b ,d");
    });

    test("a paste of several adds them and inserts nothing", () => {
        const { field, paste, added } = setup("dra");
        expect(paste("a,b")).toBe(false);
        expect(added()).toEqual(["a", "b"]);
        expect(field.value).toBe("dra");
    });

    test("a paste of one, or with no parse, stays a paste", () => {
        const one = setup("");
        expect(one.paste("a")).toBe(true);
        expect(one.added()).toEqual([]);
    });

    test("without parse a paste is the browser's own", () => {
        const onAdd = vi.fn();
        render(
            <TagInputDiv
                label="Wards"
                onAdd={onAdd}
            />,
        );
        expect(
            fireEvent.paste(document.querySelector("input")!, {
                clipboardData: { getData: () => "a,b" },
            }),
        ).toBe(true);
        expect(onAdd).not.toHaveBeenCalled();
    });

    test("refused text goes where the paste would have, with the caret after it", () => {
        const { field, paste } = setup("xyz", ["b"]);
        field.setSelectionRange(1, 2);
        paste("a,b");
        expect(field.value).toBe("xbz");
        expect([field.selectionStart, field.selectionEnd]).toEqual([2, 2]);
    });
});

test("a rejected paste cannot replace a draft updated synchronously by the consumer", () => {
    const onChange = vi.fn();
    render(
        <TagInputDiv
            label="Tags"
            value="xyz"
            onChange={onChange}
            parse={commas}
            onAdd={(tag) => {
                input.value = "next";
                return tag !== "b";
            }}
        />,
    );
    const input = document.querySelector("input")!;
    input.setSelectionRange(1, 2);
    fireEvent.paste(input, { clipboardData: { getData: () => "a,b" } });
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("next");
});
