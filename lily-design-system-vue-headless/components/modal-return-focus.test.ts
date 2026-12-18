// A confirmation opened from a form, both closed in one update (tasks.md P85-T34): the confirmation's opener closed with the
// form, so focus goes where the form gives it back, and never falls to the page (WCAG 2.4.3). Whichever comes first.
import { render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, expect, test } from "vitest";
import { h, nextTick, type FunctionalComponent } from "vue";
import AlertDialog from "./AlertDialog.vue";
import Dialog from "./Dialog.vue";

let edit: HTMLButtonElement;
beforeEach(() => {
    edit = document.body.appendChild(document.createElement("button"));
    edit.focus();
});
afterEach(() => edit.remove());

type Props = { form: boolean; question: boolean; formFirst: boolean };
const Page: FunctionalComponent<Props> = ({ form, question, formFirst }) => {
    const dialogs = [
        h(Dialog, { key: "form", label: "Edit", open: form }, () =>
            h("input", { "aria-label": "Name" }),
        ),
        h(AlertDialog, { key: "question", title: "Discard your changes?", open: question }, () =>
            h("button", "Discard changes"),
        ),
    ];
    return formFirst ? dialogs : dialogs.reverse();
};
Page.props = { form: Boolean, question: Boolean, formFirst: Boolean };

test.each([true, false])(
    '"Discard changes" closes a confirmation and the form beneath it: focus goes to what opened the form (form first: %s)',
    async (formFirst) => {
        const { rerender } = render(Page, { props: { form: false, question: false, formFirst } });
        await rerender({ form: true });
        await nextTick();
        screen.getByLabelText("Name").focus();
        await rerender({ question: true });
        await nextTick();
        expect(document.activeElement?.textContent).toBe("Discard changes");
        await rerender({ form: false, question: false });
        await nextTick();
        expect(document.activeElement).toBe(edit);
    },
);
