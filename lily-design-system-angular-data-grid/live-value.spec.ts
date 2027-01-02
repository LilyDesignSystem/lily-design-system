// What `[lilyValue]` writes into an input, and what it leaves alone.
import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { expect, test } from "vitest";

import { LilyValue } from "./live-value";

@Component({
    selector: "lily-test-box",
    standalone: true,
    imports: [LilyValue],
    template: `<input [attr.type]="type()" [lilyValue]="value()" />`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
class Box {
    readonly type = input("text");
    readonly value = input<unknown>("");
}

function box(type: string) {
    const fixture = TestBed.createComponent(Box);
    fixture.componentRef.setInput("type", type);
    fixture.detectChanges();
    const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
    const show = (value: unknown) => {
        fixture.componentRef.setInput("value", value);
        fixture.detectChanges();
    };
    return { field, show };
}

test("shows the value, and empties the box for null or undefined", () => {
    const { field, show } = box("text");
    show("a");
    expect(field.value).toBe("a");
    show(null);
    expect(field.value).toBe("");
    show("b");
    show(undefined);
    expect(field.value).toBe("");
});

test("leaves a number written another way, and an empty number box, alone", () => {
    const { field, show } = box("number");
    show("3");
    field.value = "2.0";
    show("2");
    expect(field.value).toBe("2.0");
    field.value = "";
    show(null);
    expect(field.value).toBe("");
    show("0");
    expect(field.value).toBe("0");
    show("");
    expect(field.value).toBe("");
    show("5");
    show("6");
    expect(field.value).toBe("6");
});
