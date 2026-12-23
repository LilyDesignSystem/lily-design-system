import { afterFormReset, formOwner } from "../after-form-reset";

/** Svelte listens for native resets on the document. Forms in a shadow
 * tree or another document don't send their reset event there. */
export function syncIsolatedReset<
    T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
>(field: T, sync: (field: T) => void, formId?: string | null) {
    const form = formOwner(field, formId ?? undefined);
    if (form && form.getRootNode() !== document) {
        return { destroy: afterFormReset(form, () => sync(field)) };
    }
}

/** An attachment runs after Svelte updates the form attribute, when
 * input.form already points at the new owner. Changing the id replaces
 * the listener even if Svelte keeps the same input element. */
export function inputReset(
    formId: string | null | undefined,
    sync: (input: HTMLInputElement) => void,
) {
    return (input: HTMLInputElement) => syncIsolatedReset(input, sync, formId)?.destroy;
}

/** Edits made between a native reset and its deferred callback belong to
 * the new form. Restore only the untouched parts of a composite field. */
export function resetEdits<Key extends string | number>() {
    const pending = new Map<Event, Set<Key>>();
    return {
        record(key: Key) {
            for (const changes of pending.values()) changes.add(key);
        },
        listen(form: HTMLFormElement, restore: (changed: ReadonlySet<Key>) => void) {
            const start = (event: Event) => {
                if (event.target !== form) return;
                pending.set(event, new Set());
                // A later listener may cancel this reset. Keep edits made
                // after an earlier successful reset in the same task.
                queueMicrotask(() => {
                    if (event.defaultPrevented) pending.delete(event);
                });
            };
            // Capture, like afterFormReset, so a consumer's reset listener that
            // stops the event cannot hide it from one of the two.
            form.addEventListener("reset", start, true);
            const detach = afterFormReset(form, () => {
                const latest = [...pending.keys()]
                    .reverse()
                    .find((event) => !event.defaultPrevented)!;
                const changed = pending.get(latest)!;
                pending.clear();
                restore(changed);
            });
            return () => {
                pending.clear();
                form.removeEventListener("reset", start, true);
                detach();
            };
        },
    };
}
