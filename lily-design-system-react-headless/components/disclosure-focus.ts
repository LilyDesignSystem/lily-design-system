import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { available } from "./focus-availability";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
const FOCUSABLE =
    'a[href], button, input, select, textarea, summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/** Remember focus before React removes a panel. Only move it on a transition,
 * leaving both initial rendering and focus outside the panel alone. */
export function useDisclosureFocus<T extends HTMLElement>(expanded: boolean, focusOnOpen = false) {
    const triggerButton = useRef<HTMLButtonElement>(null);
    const content = useRef<T | null>(null);
    const restore = useRef(false);
    const contentRef = useCallback((panel: T | null) => {
        const previous = content.current;
        if (!panel && previous) {
            const scope = previous.getRootNode() as Document | ShadowRoot;
            restore.current = previous.contains(scope.activeElement);
        }
        content.current = panel;
    }, []);
    const wasExpanded = useRef(expanded);
    useBeforePaint(() => {
        const opened = expanded && !wasExpanded.current;
        wasExpanded.current = expanded;
        if (!expanded && restore.current) triggerButton.current?.focus();
        restore.current = false;
        if (!opened || !focusOnOpen || !content.current) return;
        for (const target of content.current.querySelectorAll<HTMLElement>(FOCUSABLE)) {
            if (!available(target)) continue;
            target.focus();
            break;
        }
    }, [expanded, focusOnOpen]);
    return { triggerButton, contentRef };
}
