import type { HTMLAttributes } from "svelte/elements";

function block(event: Event) {
    event.preventDefault();
    event.stopImmediatePropagation();
}

function activationKey(event: KeyboardEvent) {
    return (
        (event.key === "Enter" || event.key === " ") && !event.isComposing && event.keyCode !== 229
    );
}

/** Stop activation in capture, before a descendant or delegated listener
 * can act. Keep navigation keys available to the enclosing menu or dialog. */
export function disabledActivation<T extends HTMLElement>(
    attributes: Pick<HTMLAttributes<T>, "onkeydowncapture" | "onkeyupcapture">,
) {
    return {
        onclickcapture: block,
        onkeydowncapture(event: KeyboardEvent & { currentTarget: T }) {
            if (activationKey(event)) block(event);
            else attributes.onkeydowncapture?.(event);
        },
        onkeyupcapture(event: KeyboardEvent & { currentTarget: T }) {
            if (activationKey(event)) block(event);
            else attributes.onkeyupcapture?.(event);
        },
    };
}

export function buttonUnavailable(
    attributes: Pick<HTMLAttributes<HTMLElement>, "aria-disabled">,
    disabled?: boolean | null,
) {
    const aria = attributes["aria-disabled"];
    return disabled || aria === true || aria === "true";
}

/** An unavailable action must not run even when a nested element
 * receives the click or the button remains focusable via aria-disabled. */
export function buttonActivation<T extends HTMLButtonElement | HTMLInputElement>(
    attributes: HTMLAttributes<T>,
    disabled?: boolean | null,
) {
    return buttonUnavailable(attributes, disabled) ? disabledActivation(attributes) : {};
}
