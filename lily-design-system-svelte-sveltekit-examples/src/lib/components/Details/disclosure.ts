import type { HTMLAttributes } from "svelte/elements";
import { disabledActivation } from "../Button/disabled-activation";

// Announce and enforce the disabled state on the focusable disclosure
// control. The parent can still update its bound state programmatically.
export function disclosureActivation(disabled: HTMLAttributes<HTMLElement>["aria-disabled"]) {
    return disabled === true || disabled === "true"
        ? { "aria-disabled": true, ...disabledActivation({}) }
        : {};
}
