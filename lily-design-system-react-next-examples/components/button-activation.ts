import type { KeyboardEvent, KeyboardEventHandler, SyntheticEvent } from "react";

/** Intercept activation before a child or delegated handler can act. */
function blockActivation(event: SyntheticEvent) {
    event.preventDefault();
    event.stopPropagation();
}

export function blockButtonClick(disabled: boolean, ariaDisabled?: unknown) {
    return disabled || ariaDisabled === true || ariaDisabled === "true"
        ? { onClickCapture: blockActivation }
        : {};
}

/** Prevent native activation and user callbacks while keeping the input focusable.
 * Navigation and composition still belong to the caller. */
export function inputActivation<T extends HTMLElement>(
    disabled: boolean,
    props: {
        "aria-disabled"?: unknown;
        onKeyDownCapture?: KeyboardEventHandler<T>;
        onKeyUpCapture?: KeyboardEventHandler<T>;
    },
) {
    const guard = blockButtonClick(disabled, props["aria-disabled"]);
    if (!guard.onClickCapture) return {};
    const guardKey = (handler?: KeyboardEventHandler<T>) => (event: KeyboardEvent<T>) => {
        if (
            (event.key === " " || event.key === "Enter") &&
            !event.nativeEvent.isComposing &&
            event.nativeEvent.keyCode !== 229
        ) {
            blockActivation(event);
            return;
        }
        handler?.(event);
    };
    return {
        ...guard,
        onKeyDownCapture: guardKey(props.onKeyDownCapture),
        onKeyUpCapture: guardKey(props.onKeyUpCapture),
    };
}

export function disclosureActivation(disabled: unknown) {
    if (disabled !== true && disabled !== "true") return {};
    return { "aria-disabled": true, ...inputActivation<HTMLElement>(true, {}) };
}
