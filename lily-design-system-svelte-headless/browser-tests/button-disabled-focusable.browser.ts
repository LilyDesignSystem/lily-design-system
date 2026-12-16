// Button's disabledFocusable in a real browser (tasks.md P85-T15, the Roadmaps busy action): Tab reaches it, and neither
// Enter or Space on it nor Enter in one of its form's fields (implicit submission, which jsdom does not model) submits.
// It is focused with focus(), which a natively disabled button refuses: WebKit's Tab skips buttons by default.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Button from "../components/Button/Button.svelte";

const label = createRawSnippet(() => ({ render: () => "<span>Publish</span>" }));
let mounted: Record<string, unknown> | undefined;
let form: HTMLFormElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    form?.remove();
});

function setUp(disabledFocusable: boolean) {
    form = document.createElement("form");
    form.innerHTML = '<label>Title <input name="title" /></label>';
    document.body.append(form);
    let submits = 0;
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submits += 1;
    });
    mounted = mount(Button, {
        target: form,
        props: { type: "submit", disabled: disabledFocusable, disabledFocusable, children: label },
    });
    flushSync();
    return { submitted: () => submits };
}

test("it takes focus; Enter, Space and implicit submission do nothing", async () => {
    const { submitted } = setUp(true);
    form!.querySelector("input")!.focus();
    await userEvent.keyboard("{Enter}");
    const button = form!.querySelector("button")!;
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(submitted()).toBe(0);
    expect(document.activeElement).toBe(button);
});

test("without it, Enter in the field submits (the control case)", async () => {
    const { submitted } = setUp(false);
    form!.querySelector("input")!.focus();
    await userEvent.keyboard("{Enter}");
    expect(submitted()).toBe(1);
});
