import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test } from "vitest";

import { TagInputDiv } from "./TagInputDiv";

const commas = (text: string) => text.split(",");
const field = () => document.querySelector<HTMLInputElement>("input.tag-input-div-field")!;
const settle = () => Promise.resolve(TestBed.tick());
function press() {
    field().dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
}
function paste(text: string) {
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
    field().dispatchEvent(event);
    return event.defaultPrevented;
}

/** Renders the component with this text, a parse on commas unless told not to, and the tags that are refused. */
async function make(text: string, refused: string[], parse = true): Promise<string[]> {
    const asked: string[] = [];
    const fixture = TestBed.createComponent(TagInputDiv);
    document.body.appendChild(fixture.nativeElement);
    for (const [name, value] of Object.entries({
        label: "Tags",
        value: text,
        parse: parse ? commas : undefined,
        inputAttributes: { id: "draft", "aria-describedby": "hint", name: "not-this" },
        canAdd: (tag: string) => {
            asked.push(tag);
            return !refused.includes(tag);
        },
    }))
        fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    expect(field().hasAttribute("name")).toBe(false);
    return asked;
}

afterEach(() => {
    TestBed.resetTestingModule();
});

describe("TagInputDiv parse and inputAttributes (tasks.md P85-T9, P96-T64)", () => {
    test("Enter adds every tag and keeps the refused ones with their separators", async () => {
        const asked = await make("a, b ,c,d", ["b", "d"]);
        press();
        await settle();
        expect(asked).toEqual(["a", "b", "c", "d"]);
        expect(field().value).toBe("b ,d");
    });

    test("a paste of two adds both in place of the text", async () => {
        const asked = await make("draft", []);
        expect(paste("a,b")).toBe(true);
        await settle();
        expect(asked).toEqual(["a", "b"]);
        expect(field().value).toBe("draft");
    });

    test("a refused tag goes where the paste would have, with the caret after it", async () => {
        await make("xy", ["b"]);
        field().setSelectionRange(1, 1);
        expect(paste("a,b")).toBe(true);
        await settle();
        expect(field().value).toBe("xby");
        expect(field().selectionStart).toBe(2);
    });

    test("a paste of one, or with no parse, stays a paste", async () => {
        const asked = await make("", []);
        expect(paste("a")).toBe(false);
        expect(asked).toEqual([]);
    });

    test("with no parse, commas are part of the tag", async () => {
        const asked = await make("a,b", [], false);
        expect(paste("c,d")).toBe(false);
        press();
        await settle();
        expect(asked).toEqual(["a,b"]);
    });

    test("inputAttributes go on the field", async () => {
        await make("ward", []);
        expect(field().id).toBe("draft");
        expect(field().getAttribute("aria-describedby")).toBe("hint");
        expect(field().value).toBe("ward");
    });
});
