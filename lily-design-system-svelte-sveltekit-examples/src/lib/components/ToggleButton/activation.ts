import type { HTMLButtonAttributes } from "svelte/elements";

/** Use the same cancellable click for a pointer, Enter and Space. */
export function toggleActivation(
    attributes: () => Pick<HTMLButtonAttributes, "onclick" | "onkeydown">,
    toggle: () => void,
) {
    return {
        onclick(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
            if (event.currentTarget.matches(":disabled")) return;
            attributes().onclick?.(event);
            if (!event.defaultPrevented) toggle();
        },
        onkeydown(event: KeyboardEvent & { currentTarget: HTMLButtonElement }) {
            attributes().onkeydown?.(event);
            if (
                (event.key !== " " && event.key !== "Enter") ||
                event.defaultPrevented ||
                event.isComposing ||
                event.keyCode === 229 ||
                event.currentTarget.matches(":disabled")
            )
                return;
            // A single Enter already generates a native click.
            if (event.key === "Enter" && !event.repeat) return;
            event.preventDefault();
            if (!event.repeat) event.currentTarget.click();
        },
    };
}
