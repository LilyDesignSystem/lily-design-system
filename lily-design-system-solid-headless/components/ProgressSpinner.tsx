// ProgressSpinner component
//
// A headless indeterminate loading indicator that renders a <div> with
// role="status" and aria-live={p.live} to announce the loading state to screen
// readers without interrupting the user. Unlike ProgressCircle which shows a
// specific percentage, ProgressSpinner indicates an ongoing process of unknown
// duration. Consumers provide their own spinning animation via CSS. Commonly
// used for data fetching, form submissions, and async operations.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name describing the loading state via aria-label.
//   children — JSX.Element, optional. Content rendered inside (e.g., "Loading..." text).
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <ProgressSpinner label="Loading data" />
//
// Examples:
//
//   <ProgressSpinner label="Loading data" />
//
//
//   <ProgressSpinner label="Loading search results">
//     <span>Loading...</span>
//   </ProgressSpinner>
//
// Keyboard:
//   None — this is a passive, read-only status indicator with no interactive behavior.
//
// Accessibility:
//   - role="status" identifies the element as a status region for non-urgent updates
//   - aria-label describes what is loading
//   - aria-live={p.live} ensures content changes are announced without interrupting
//
// Internationalization:
//   - The label prop is the only user-facing text; no hardcoded strings
//   - Optional visible text comes through children prop
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling and animation
//   - Do not add SVG, canvas, or animation — consumer provides the spinner visual
//   - Uses role="status" not role="progressbar" because duration is indeterminate
//
// References:
//   - WAI-ARIA status role: https://www.w3.org/WAI/ARIA/apd/roles/status/
//   - MDN aria-live: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-live

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface ProgressSpinnerProps {
    class?: string;
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Accessible label for the spinner. */
    label: string;
    /** Optional content rendered inside. */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function ProgressSpinner(props: ProgressSpinnerProps) {
    const p = withDefaults({ class: "" as const, live: "polite" as const }, props);
    const restProps = omit(p, "class", "atomic", "live", "label", "children");
    return (
        <div
            class={`progress-spinner ${p.class}`}
            role="status"
            aria-label={p.label}
            aria-live={p.live}
            aria-atomic={attr(p.atomic)}
            {...restProps}
        >
            {p.children && <>{p.children}</>}
        </div>
    );
}
