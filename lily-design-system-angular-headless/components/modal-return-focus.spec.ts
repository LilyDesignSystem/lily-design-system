// A confirmation opened from a form, both closed in one update (tasks.md P85-T34): the confirmation's opener closed with the
// form, so focus goes where the form gives it back, and never falls to the page (WCAG 2.4.3). Whichever comes first.
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, expect, test } from "vitest";
import { AlertDialog } from "./AlertDialog";
import { Dialog } from "./Dialog";

const FORM = `<lily-dialog label="Edit" [open]="form()"><input aria-label="Name" /></lily-dialog>`;
const QUESTION = `<lily-alert-dialog title="Discard your changes?" [open]="question()"><button id="discard">Discard changes</button></lily-alert-dialog>`;

class Page {
    readonly form = signal(false);
    readonly question = signal(false);
}

@Component({
    selector: "test-form-first",
    standalone: true,
    imports: [AlertDialog, Dialog],
    template: `<button id="edit">Edit</button>${FORM}${QUESTION}`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormFirst extends Page {}

@Component({
    selector: "test-question-first",
    standalone: true,
    imports: [AlertDialog, Dialog],
    template: `<button id="edit">Edit</button>${QUESTION}${FORM}`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
class QuestionFirst extends Page {}

afterEach(() => {
    document.body.innerHTML = "";
});

function show(page: typeof FormFirst | typeof QuestionFirst) {
    const fixture = TestBed.createComponent(page);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const set = (form: boolean, question: boolean) => {
        fixture.componentInstance.form.set(form);
        fixture.componentInstance.question.set(question);
        fixture.detectChanges();
    };
    const [edit, field, discard] = ["#edit", "input", "#discard"].map(
        (selector) => fixture.nativeElement.querySelector(selector) as HTMLElement,
    );
    return { set, edit, field, discard };
}

test.each([
    ["the form first", FormFirst],
    ["the question first", QuestionFirst],
])(
    '"Discard changes" closes a confirmation and the form beneath it: focus goes to what opened the form (%s)',
    (_, page) => {
        const { set, edit, field, discard } = show(page);
        edit.focus();
        set(true, false);
        field.focus();
        set(true, true);
        expect(document.activeElement).toBe(discard);
        set(false, false);
        expect(document.activeElement).toBe(edit);
    },
);

test("two dialogs each opened from inside the other, both closed, do not send focus round for ever", () => {
    const { set, edit, field, discard } = show(FormFirst);
    edit.focus();
    set(true, false);
    field.focus();
    set(true, true);
    set(false, true);
    discard.focus();
    set(true, true); // the form again, from the question
    field.focus();
    set(false, false);
    // It ends. jsdom leaves focus on the closed dialog's button, where a browser gives it to the page.
    expect(document.activeElement).toBe(discard);
});
