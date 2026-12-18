// A confirmation opened from a form, both closed in one update, in a real browser (tasks.md P85-T34): focus goes to what
// opened the form, whether the closed dialogs leave the page or stay in it (TimeoutDialog does), whichever comes first.
import { useLayoutEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import AlertDialog from "../components/AlertDialog";
import Dialog from "../components/Dialog";
import TimeoutDialog from "../components/TimeoutDialog";

type Open = { form: boolean; question: boolean };
const app = { set: (_open: Open) => {} };
let root: Root | undefined;

afterEach(() => {
    root?.unmount();
    document.body.innerHTML = "";
});

function Page({ stays, formFirst }: { stays: boolean; formFirst: boolean }) {
    const [open, set] = useState<Open>({ form: false, question: false });
    useLayoutEffect(() => {
        app.set = set;
    }, []);
    const field = <input aria-label="Name" />;
    const form: ReactNode = stays ? (
        <TimeoutDialog
            key="form"
            label="Edit"
            open={open.form}
        >
            {field}
        </TimeoutDialog>
    ) : (
        <Dialog
            key="form"
            label="Edit"
            open={open.form}
        >
            {field}
        </Dialog>
    );
    const question = (
        <AlertDialog
            key="question"
            title="Discard your changes?"
            open={open.question}
        >
            <button>Discard changes</button>
        </AlertDialog>
    );
    return (
        <>
            <button>Edit</button>
            {formFirst ? [form, question] : [question, form]}
        </>
    );
}

test.each([
    [false, true],
    [false, false],
    [true, true],
    [true, false],
])(
    "focus goes to what opened the form (form stays in the page: %s, form first: %s)",
    async (stays, formFirst) => {
        root = createRoot(document.body.appendChild(document.createElement("div")));
        flushSync(() =>
            root!.render(
                <Page
                    stays={stays}
                    formFirst={formFirst}
                />,
            ),
        );
        const edit = document.querySelector("button")!;
        edit.focus();
        flushSync(() => app.set({ form: true, question: false }));
        document.querySelector("input")!.focus();
        flushSync(() => app.set({ form: true, question: true }));
        await expect.poll(() => document.activeElement?.textContent).toBe("Discard changes");
        flushSync(() => app.set({ form: false, question: false }));
        await expect.poll(() => document.activeElement).toBe(edit);
        expect(document.querySelector("dialog[open]")).toBe(null);
    },
);
