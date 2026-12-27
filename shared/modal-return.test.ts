// @vitest-environment jsdom
// Where a closing dialog really sends focus (tasks.md P85-T34).

import { afterEach, describe, expect, test } from "vitest";
import { noteReturn, returnPoint } from "./modal-return";

const html = (markup: string) => (document.body.innerHTML = markup);
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

afterEach(() => (document.body.innerHTML = ""));

describe("returnPoint", () => {
    test("is the target itself when it is on the page, in no dialog or an open one", () => {
        html('<button id="a"></button><dialog open><button id="b"></button></dialog>');
        expect(returnPoint(byId("a"))).toBe(byId("a"));
        expect(returnPoint(byId("b"))).toBe(byId("b"));
    });

    test("follows a dialog that closed to where that one gives focus back", () => {
        html('<button id="a"></button><dialog id="d"><button id="b"></button></dialog>');
        noteReturn(byId<HTMLDialogElement>("d"), () => byId("a"));
        expect(returnPoint(byId("b"))).toBe(byId("a"));
    });

    test("is nothing for no target, one gone from the page, or a closed dialog that noted nothing", () => {
        html('<dialog><button id="b"></button></dialog>');
        expect(returnPoint(null)).toBe(null);
        expect(returnPoint(document.createElement("button"))).toBe(null);
        expect(returnPoint(byId("b"))).toBe(null);
    });

    test("ends where two dialogs were each opened from inside the other", () => {
        html(
            '<dialog id="d"><button id="a"></button></dialog><dialog id="e"><button id="b"></button></dialog>',
        );
        noteReturn(byId<HTMLDialogElement>("d"), () => byId("b"));
        noteReturn(byId<HTMLDialogElement>("e"), () => byId("a"));
        expect(returnPoint(byId("a"))).toBe(null);
    });
});
