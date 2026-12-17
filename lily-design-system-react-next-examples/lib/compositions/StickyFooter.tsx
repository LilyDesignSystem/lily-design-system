"use client";

// StickyFooter: a composition, not a catalog component (tasks.md P96-T13, ported from the SvelteKit examples in
// P96-T42). Footer, with named places for notices and actions, such as a form's Save and Cancel.
//
// - pinned is the app's decision, from its own media query: pin it on a screen tall enough, and leave it in the
//   page flow on a short one (or one zoomed until it is short), where a fixed bar would cover most of the page.
// - Empty (no notices and no actions rendered) it collapses to nothing and measures 0.
// - Pinned, it is capped at half the viewport and its notices scroll while the actions stay in view. Once they
//   scroll, the notices become a labelled region with a tab stop, so a keyboard can scroll them (noticesLabel).
// - onMeasure reports the footer's block size while it is pinned, and 0 when it is not or is empty. The app sets
//   --lily-fixed-bar-block-end on the root from it, so the themes' scroll-padding keeps a focused control clear of
//   the footer (WCAG 2.2 SC 2.4.11). The footer does not write to the document itself.
// - While pinned, a control that takes focus and is still under the footer is scrolled clear of it. Chromium and
//   Firefox already do this from the scroll padding; WebKit scrolls only far enough to show a text field's caret.
//   Scrolling it into view with block "nearest" honours the same scroll padding in every engine, and does nothing
//   when the control is already clear. In the flow, no listener.

import { useEffect, useRef, useState, type ReactNode } from "react";
import Footer from "@lily/Footer";
import { useBlockSize } from "./hooks";
import "@/assets/css/admin-layouts.css";

export default function StickyFooter({
    className = "",
    label,
    pinned = false,
    noticesLabel,
    notices,
    actions,
    onMeasure,
    ...restProps
}: {
    className?: string;
    /** An accessible name for the footer. */
    label?: string;
    /** Fixed to the bottom of the viewport (the app decides, by screen height); otherwise in the page flow. */
    pinned?: boolean;
    /** Names the notices once they scroll (a region with a tab stop). */
    noticesLabel: string;
    /** Notices, each one element; none renders nothing. */
    notices?: ReactNode;
    /** Actions, such as Save and Cancel; none renders nothing. */
    actions?: ReactNode;
    /** The footer's block size in CSS pixels while pinned; 0 when it is in the flow or empty. */
    onMeasure?: (size: number) => void;
    [key: string]: unknown;
}) {
    const footer = useRef<HTMLElement>(null);
    const noticesBox = useRef<HTMLDivElement>(null);
    const [scrolls, setScrolls] = useState(false);
    const report = useRef(onMeasure);
    report.current = onMeasure;

    // Report the pinned size, and 0 when the footer is in the flow, so the app's scroll padding follows it.
    useBlockSize(footer, (size) => report.current?.(pinned ? size : 0), [pinned]);

    // While pinned: after the browser's own focus scroll, bring a focused control still under the footer clear of it.
    useEffect(() => {
        const node = footer.current;
        if (!pinned || !node) return;
        let frame = 0;
        const onFocusIn = (event: FocusEvent) => {
            const target = event.target;
            if (!(target instanceof HTMLElement) || node.contains(target)) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const top = node.getBoundingClientRect().top;
                if (target.getBoundingClientRect().bottom > top + 0.5) {
                    target.scrollIntoView({ block: "nearest", inline: "nearest" });
                    // The scroll padding is the footer's rounded size, and WebKit can stop a fraction of a pixel short
                    // of it: scroll the rest, so the control ends wholly above the footer.
                    const rest =
                        target.getBoundingClientRect().bottom - node.getBoundingClientRect().top;
                    if (rest > 0) window.scrollBy(0, Math.ceil(rest));
                }
            });
        };
        document.addEventListener("focusin", onFocusIn);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("focusin", onFocusIn);
        };
    }, [pinned]);

    // Whether the notices overflow their capped box: watched only while pinned (in the flow they never scroll).
    useEffect(() => {
        const node = noticesBox.current;
        if (!pinned || !node) {
            setScrolls(false);
            return;
        }
        const check = () => setScrolls(node.scrollHeight > node.clientHeight + 1);
        const observer = new ResizeObserver(check);
        observer.observe(node);
        for (const child of node.children) observer.observe(child);
        const children = new MutationObserver(() => {
            for (const child of node.children) observer.observe(child);
            check();
        });
        children.observe(node, { childList: true });
        check();
        return () => {
            observer.disconnect();
            children.disconnect();
            setScrolls(false);
        };
    }, [pinned]);

    return (
        <Footer
            ref={footer}
            className={`sticky-footer ${className}`}
            label={label}
            data-pinned={pinned || undefined}
            {...restProps}
        >
            <div
                ref={noticesBox}
                className="footer-notices"
                role={scrolls ? "region" : undefined}
                aria-label={scrolls ? noticesLabel : undefined}
                tabIndex={scrolls ? 0 : undefined}
                data-scrolls={scrolls || undefined}
            >
                {notices}
            </div>
            <div className="footer-actions">{actions}</div>
        </Footer>
    );
}
