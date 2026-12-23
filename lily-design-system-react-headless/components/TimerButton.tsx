// TimerButton activates once, on a manual press or at the countdown deadline.

import { buttonCountdown, countdownSeconds } from "./button-countdown";
import React, { useLayoutEffect, useRef, useState } from "react";
import { useNameWarning } from "./name-warning";
import { startButtonTimer } from "./timer-fieldset";
import { blockButtonClick } from "./button-activation";

export interface TimerButtonProps {
    className?: string;
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Accessible label describing the action. */
    label: string;
    /** Countdown duration in seconds. */
    duration: number;
    /** Called when the button activates manually or via timer. */
    onClick?: () => void;
    /** Whether the button is disabled. */
    disabled?: boolean;
    /** Button content. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function TimerButton({
    className = "",
    live = "polite",
    atomic = undefined,
    label,
    duration,
    onClick = undefined,
    disabled = false,
    children,
    ...restProps
}: TimerButtonProps) {
    const button = useRef<HTMLButtonElement>(null);
    const setButton = useNameWarning<HTMLButtonElement>("TimerButton", label, restProps, button);
    const [remainingSeconds, setRemainingSeconds] = useState(() => countdownSeconds(duration));
    const callback = useRef(onClick);
    useLayoutEffect(() => {
        callback.current = onClick;
    }, [onClick]);
    // A new callback should take effect without moving the deadline.
    const [countdown] = useState(() =>
        buttonCountdown(setRemainingSeconds, () => callback.current?.()),
    );
    const unavailable =
        disabled || restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true";
    useLayoutEffect(
        () =>
            button.current
                ? startButtonTimer(button.current, duration, unavailable, countdown.start)
                : undefined,
        [countdown, duration, unavailable],
    );

    return (
        <button
            aria-label={label}
            {...restProps}
            ref={setButton}
            type="button"
            className={`timer-button ${className}`}
            aria-live={live}
            aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
            data-remaining-seconds={remainingSeconds}
            disabled={disabled}
            onClick={(event) => {
                if (
                    !event.defaultPrevented &&
                    !unavailable &&
                    !event.currentTarget.matches(":disabled")
                )
                    countdown.fire();
            }}
            {...blockButtonClick(unavailable)}
        >
            {children}
        </button>
    );
}
