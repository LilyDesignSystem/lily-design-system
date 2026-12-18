// A confirmation opened from a form, both closed in one update (tasks.md P85-T34): the confirmation's opener closed with the
// form, so focus goes where the form gives it back, and never falls to the page (WCAG 2.4.3). Whichever comes first.
import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, beforeEach, expect, test } from "vitest";
import AlertDialog from "./AlertDialog";
import Dialog from "./Dialog";

let edit: HTMLButtonElement;
beforeEach(() => {
    edit = document.body.appendChild(document.createElement("button"));
    edit.focus();
});
afterEach(() => edit.remove());

test.each([true, false])(
    '"Discard changes" closes a confirmation and the form beneath it: focus goes to what opened the form (form first: %s)',
    (formFirst) => {
        const [form, setForm] = createSignal(true);
        const [question, setQuestion] = createSignal(false);
        const Form = () => (
            <Dialog
                label="Edit"
                open={form()}
            >
                <input aria-label="Name" />
            </Dialog>
        );
        const Question = () => (
            <AlertDialog
                title="Discard your changes?"
                open={question()}
            >
                <button>Discard changes</button>
            </AlertDialog>
        );
        render(() => (
            <>
                {formFirst ? <Form /> : <Question />}
                {formFirst ? <Question /> : <Form />}
            </>
        ));
        flush();
        screen.getByLabelText("Name").focus();
        setQuestion(true);
        flush();
        expect(document.activeElement?.textContent).toBe("Discard changes");
        setForm(false);
        setQuestion(false);
        flush();
        expect(document.activeElement).toBe(edit);
    },
);
