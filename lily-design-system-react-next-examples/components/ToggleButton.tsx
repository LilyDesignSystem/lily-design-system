// ToggleButton component
//
// A headless toggle button: a native <button> with aria-pressed, the WAI-ARIA
// toggle button pattern. Supports click and
// keyboard (Enter and Space) interaction. The pressed state is bindable for
// two-way data flow. For actions that stay on, such as Bold, Mute or
// Favourite; for a setting that turns on or off, use SwitchButton (role="switch").
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label.
//   pressed — boolean, default false. Whether the toggle is on. Bindable.
//   disabled — boolean, default false. Whether the toggle is disabled.
//   children — ReactNode, optional. Button content.
//   ...restProps — additional HTML attributes spread onto the <button>.
//
// Syntax:
//   <ToggleButton label="Dark mode" pressed={pressed} onChange={setPressed} />
//
// Examples:
//
//   <ToggleButton label="Dark mode" pressed={pressed} onChange={setPressed} />
//
//
//   <ToggleButton label="Mute audio" pressed={muted} onChange={setMuted} disabled={locked} />
//
// Keyboard:
//   - Space: toggles between on and off states
//   - Enter: activates the button (native button behavior)
//
// Accessibility:
//   - A native <button>: no role is needed; a screen reader says "toggle button"
//   - aria-pressed={pressed} communicates the current state ("pressed" / "not pressed")
//   - aria-label={label} provides the accessible name
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses controlled for two-way data binding on pressed
//   - type="button" prevents accidental form submission
//
// References:
//   - WAI-ARIA Button Pattern (toggle button): https://www.w3.org/WAI/ARIA/apg/patterns/button/
//   - aria-pressed: https://www.w3.org/TR/wai-aria-1.2/#aria-pressed

import { blockButtonClick } from "./button-activation";
import React from "react";
import { useFollowedProp } from "./followed-prop";

export interface ToggleButtonProps {
    className?: string;
    /** Accessible label. */
    label: string;
    /** Whether the toggle is on. Bindable. */
    pressed?: boolean;
    /** Whether the toggle is disabled. */
    disabled?: boolean;
    /** Optional button content. */
    children?: React.ReactNode;
    /** Callback when pressed changes. */
    onChange?: (value: boolean) => void;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
    [key: string]: unknown;
}

export default function ToggleButton({
    className = "",
    label,
    pressed: pressedProp = false,
    disabled = false,
    onChange,
    onClick,
    onKeyDown,
    children,
    ...restProps
}: ToggleButtonProps) {
    const [pressed, setPressed] = useFollowedProp(pressedProp, pressedProp);

    function toggle(event: React.MouseEvent<HTMLButtonElement>) {
        if (event.currentTarget.matches(":disabled")) return;
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = !pressed;
        setPressed(next);
        onChange?.(next);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
        onKeyDown?.(event);
        // The browser generates the click for Enter and Space. Suppress only auto-repeat.
        if (
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.nativeEvent.keyCode === 229
        )
            return;
        if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault();
    }

    return (
        <button
            className={`toggle-button ${className}`}
            aria-label={label}
            disabled={disabled}
            {...restProps}
            type="button"
            aria-pressed={pressed}
            onClick={toggle}
            onKeyDown={handleKeyDown}
            {...blockButtonClick(disabled, restProps["aria-disabled"])}
        >
            {children}
        </button>
    );
}
