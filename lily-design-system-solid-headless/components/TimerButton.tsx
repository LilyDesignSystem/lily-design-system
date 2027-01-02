// TimerButton activates once, on a manual press or at the countdown deadline.

import { startButtonTimer } from "./timer-fieldset";
import { buttonCountdown, countdownSeconds } from "./button-countdown";
import type { JSX } from "@solidjs/web";
import { omit, createEffect, createMemo, createSignal, untrack } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { warnMissingName } from "./dev-warning";

export interface TimerButtonProps {
    class?: string;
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
    children: JSX.Element;
    [key: string]: unknown;
}

export default function TimerButton(props: TimerButtonProps) {
    const p = withDefaults({ class: "" as const, live: "polite" as const, disabled: false }, props);
    const restProps = omit(
        p,
        "class",
        "atomic",
        "live",
        "label",
        "duration",
        "onClick",
        "disabled",
        "children",
        "ref",
    );
    warnMissingName("TimerButton", p.label, p["aria-label"], p["aria-labelledby"]);
    const [remainingSeconds, setRemainingSeconds] = createSignal(
        untrack(() => countdownSeconds(p.duration)),
    );
    let button!: HTMLButtonElement;
    const countdown = buttonCountdown(setRemainingSeconds, () => p.onClick?.());
    // A parent can replace its entire props object for a new label or
    // callback. Only changes to the two primitive values restart the timer.
    const seconds = createMemo(() => p.duration);
    const inactive = createMemo(() => p.disabled);
    createEffect(
        followed(() => [seconds(), inactive()] as const),
        ([duration, disabled]) => startButtonTimer(button, duration, disabled, countdown.start),
    );

    return (
        <button
            ref={(el: HTMLButtonElement) => {
                button = el;
                (p.ref as ((el: HTMLButtonElement) => void) | undefined)?.(el);
            }}
            type="button"
            class={`timer-button ${p.class}`}
            aria-label={p.label}
            aria-live={p.live}
            aria-atomic={attr(p.atomic)}
            data-remaining-seconds={attr(remainingSeconds())}
            disabled={p.disabled}
            onClick={(event) => {
                if (
                    !event.defaultPrevented &&
                    !p.disabled &&
                    !event.currentTarget.matches(":disabled")
                )
                    countdown.fire();
            }}
            {...restProps}
        >
            {p.children}
        </button>
    );
}
