// A headless slide-to-confirm control. The action runs only on confirmation.
// A native click can also follow an incomplete gesture.
import React, { useEffect, useState } from "react";
import { createSlideConfirmation } from "./slide-confirmation";
import { warnMissingName } from "./dev-warning";

export interface SliderButtonProps {
    className?: string;
    /** Accessible label describing the confirmation action. */
    label: string;
    /** Percent step per Arrow Right / Arrow Left press. */
    step?: number;
    /** Whether the button is disabled. */
    disabled?: boolean;
    /** Called on a completed drag or keyboard confirmation. */
    onConfirm?: () => void;
    /** Visible label content. */
    children?: React.ReactNode;
    onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
    onPointerDown?: React.PointerEventHandler<HTMLButtonElement>;
    onPointerMove?: React.PointerEventHandler<HTMLButtonElement>;
    onPointerUp?: React.PointerEventHandler<HTMLButtonElement>;
    onPointerCancel?: React.PointerEventHandler<HTMLButtonElement>;
    onLostPointerCapture?: React.PointerEventHandler<HTMLButtonElement>;
    onBlur?: React.FocusEventHandler<HTMLButtonElement>;
    [key: string]: unknown;
}

export default function SliderButton({
    className = "",
    label,
    step = 10,
    disabled = false,
    onConfirm = undefined,
    children,
    ...restProps
}: SliderButtonProps) {
    warnMissingName("SliderButton", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [position, setPosition] = useState(0);

    const [slide] = useState(() => createSlideConfirmation(setPosition));
    const unavailable =
        disabled || restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true";
    useEffect(() => slide.releaseCapture, [slide]);
    useEffect(() => {
        if (unavailable) slide.reset();
    }, [slide, unavailable]);

    return (
        <button
            className={`slider-button ${className}`}
            aria-label={label}
            disabled={disabled}
            {...restProps}
            type="button"
            role="slider"
            aria-valuenow={position}
            aria-valuemin={0}
            aria-valuemax={100}
            onKeyDown={(event) => {
                restProps.onKeyDown?.(event);
                if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
                if (slide.keyDown(event, step)) onConfirm?.();
            }}
            onPointerDown={(event) => {
                restProps.onPointerDown?.(event);
                slide.begin(event);
            }}
            onPointerMove={(event) => {
                restProps.onPointerMove?.(event);
                slide.move(event);
            }}
            onPointerUp={(event) => {
                restProps.onPointerUp?.(event);
                if (slide.release(event)) onConfirm?.();
            }}
            onPointerCancel={(event) => {
                slide.cancel(event.pointerId);
                restProps.onPointerCancel?.(event);
            }}
            onLostPointerCapture={(event) => {
                slide.cancel(event.pointerId);
                restProps.onLostPointerCapture?.(event);
            }}
            onBlur={(event) => {
                slide.reset();
                restProps.onBlur?.(event);
            }}
        >
            {children}
        </button>
    );
}
