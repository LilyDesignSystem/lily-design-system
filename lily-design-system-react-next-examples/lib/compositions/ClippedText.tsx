"use client";

// ClippedText: a composition, not a catalog component (tasks.md P96-T15, ported from the SvelteKit examples in
// P96-T42). A text block and a Button with aria-expanded and aria-controls.
//
// - The line limit is the caller's CSS: it clamps the body while it carries data-clamped. This composition only
//   measures whether the clamp clips anything, and offers "Show more" only then.
// - It measures again when the body is resized (a narrower column, a zoom), when its text changes (a language change
//   swaps it), and when a font finishes loading (a web font is wider or narrower than its fallback, and a clamped box
//   keeps its height, so a resize observer would not see it).
// - While open, "Show less" stays, even if the text would now fit. After it is pressed, the button stays while it
//   has focus, even if the text fits, and goes once focus leaves: a focused control never vanishes under the person.
// - Nothing is measured while the text is open: every observer stops until it closes again.

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Button from "@lily/Button";

export default function ClippedText({
    moreLabel,
    lessLabel,
    lang,
    children,
}: {
    /** The button's text while the text is clipped, such as "Show more of the description". */
    moreLabel: string;
    /** The button's text while the whole text shows. */
    lessLabel: string;
    /** The text's language, when it differs from the page's. */
    lang?: string;
    /** The text. */
    children: ReactNode;
}) {
    const bodyId = `clipped-text-${useId()}`;
    const body = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [clipped, setClipped] = useState(false);
    // The button keeps its place while it has focus after closing, even when the text now fits.
    const [holding, setHolding] = useState(false);

    useEffect(() => {
        const element = body.current;
        if (!element || open) return;
        const measure = () =>
            setClipped(
                element.scrollHeight > element.clientHeight + 1 ||
                    element.scrollWidth > element.clientWidth + 1,
            );
        measure();
        const resized = new ResizeObserver(measure);
        resized.observe(element);
        const changed = new MutationObserver(measure);
        changed.observe(element, { childList: true, characterData: true, subtree: true });
        const fonts = document.fonts;
        fonts?.addEventListener("loadingdone", measure);
        void fonts?.ready.then(measure);
        return () => {
            resized.disconnect();
            changed.disconnect();
            fonts?.removeEventListener("loadingdone", measure);
        };
    }, [open]);

    function toggle(event: MouseEvent) {
        const next = !open;
        setOpen(next);
        // Closing: keep the button while it has focus, whatever the next measurement says.
        if (!next && document.activeElement === event.currentTarget) setHolding(true);
    }

    return (
        <div
            className="clipped-text"
            data-clipped={clipped ? "" : undefined}
        >
            <div
                ref={body}
                id={bodyId}
                className="clipped-text-body"
                data-clamped={open ? undefined : ""}
                lang={lang}
            >
                {children}
            </div>
            {(open || clipped || holding) && (
                <Button
                    type="button"
                    className="clipped-text-toggle"
                    aria-expanded={open}
                    aria-controls={bodyId}
                    onClick={toggle}
                    onBlur={() => setHolding(false)}
                >
                    {open ? lessLabel : moreLabel}
                </Button>
            )}
        </div>
    );
}
