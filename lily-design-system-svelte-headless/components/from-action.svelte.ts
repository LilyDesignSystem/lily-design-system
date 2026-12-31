import { untrack } from "svelte";
import type { Attachment } from "svelte/attachments";

/**
 * An action as an attachment: `{@attach fromAction(popoverState, () => open)}` does what `use:popoverState={open}` did,
 * which Svelte 5.62 deprecates (tasks.md P99-T14). The action starts once, its `update` runs when the argument changes and
 * its `destroy` when the element goes, whatever state the action reads. A bare attachment would start again each time that
 * state changed, closing and reopening a dialog.
 *
 * Svelte's own `fromAction` is in 5.32, and these packages promise 5.29. Unlike that one, `update` also runs once with the
 * first argument, so an action's `update` must do nothing for a value it already has.
 */
export function fromAction<E extends Element, T = undefined>(
    action: (
        element: E,
        argument: T,
    ) => void | { update?: (argument: T) => void; destroy?: () => void },
    argument: () => T = () => undefined as T,
): Attachment<E> {
    return (element) => {
        const started = untrack(() => action(element, argument())) ?? {};
        if (started.update)
            $effect(() => {
                const next = argument();
                untrack(() => started.update!(next));
            });
        return () => started.destroy?.();
    };
}
