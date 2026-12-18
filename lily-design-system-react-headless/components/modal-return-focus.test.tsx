// A confirmation opened from a form, both closed in one update (tasks.md P85-T34): the confirmation's opener closed with the
// form, so focus goes where the form gives it back, and never falls to the page (WCAG 2.4.3). Whichever comes first.
import React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import AlertDialog from "./AlertDialog";
import Dialog from "./Dialog";

let edit: HTMLButtonElement;
beforeEach(() => {
    edit = document.body.appendChild(document.createElement("button"));
    edit.focus();
});
afterEach(() => edit.remove());

function Page({ form, question, formFirst }: Record<"form" | "question" | "formFirst", boolean>) {
    const dialogs = [
        <Dialog
            key="form"
            label="Edit"
            open={form}
        >
            <input aria-label="Name" />
        </Dialog>,
        <AlertDialog
            key="question"
            title="Discard your changes?"
            open={question}
        >
            <button>Discard changes</button>
        </AlertDialog>,
    ];
    return <>{formFirst ? dialogs : dialogs.reverse()}</>;
}

test.each([true, false])(
    '"Discard changes" closes a confirmation and the form beneath it: focus goes to what opened the form (form first: %s)',
    (formFirst) => {
        const page = (form: boolean, question: boolean) => (
            <Page {...{ form, question, formFirst }} />
        );
        const { rerender } = render(page(true, false));
        screen.getByLabelText("Name").focus();
        rerender(page(true, true));
        expect(document.activeElement?.textContent).toBe("Discard changes");
        rerender(page(false, false));
        expect(document.activeElement).toBe(edit);
    },
);
