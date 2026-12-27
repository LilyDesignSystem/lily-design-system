// InfoState component
//
// A headless composition for empty, info, error, and success state messages.
// Renders a <section role="status"> with optional illustration, a title <h2>,
// optional description <p>, and an optional action area. The `level` prop is
// exposed via data-level for consumer styling. Consumers may alternatively
// supply `children` for fully custom content.
//
// Props:
//   class     — string, optional. CSS class name.
//   level         — "info" | "empty" | "error" | "success", default "info".
//   title         — string, required. Heading text.
//   description   — string, optional. Body text.
//   label         — string, optional. aria-label override (defaults to title).
//   illustration  — JSX.Element, optional. Visual element above title.
//   action        — JSX.Element, optional. Action area below description.
//   children      — JSX.Element, optional. Custom content (replaces title/description/action).
//   ...restProps  — additional HTML attributes spread onto the <section>.
//
// Syntax:
//   <InfoState level="empty" title="No results" description="Try a different search." />
//
// Examples:
//
//   <InfoState
//     level="empty"
//     title="Your inbox is empty"
//     description="When you get a message it will show up here."
//     illustration={<EmptyIllustration />}
//     action={<button onClick={refresh}>Refresh</button>}
//   />
//
//
//   <InfoState level="error" title="Something went wrong">
//     <p>Custom content goes here.</p>
//   </InfoState>
//
// Keyboard: None — display container.
//
// Accessibility:
//   - role="status" announces the state to assistive technologies politely
//   - aria-label defaults to title; override via label prop
//   - data-level exposed for consumer styling
//
// Internationalization:
//   - title, description, and label all consumer-supplied strings
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - When children is provided, it replaces the default title/description/action layout
//
// References:
//   - WAI-ARIA role="status": https://www.w3.org/WAI/ARIA/apg/patterns/alert/

import type { JSX } from "@solidjs/web";
import { children, omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface InfoStateProps {
    class?: string;
    /** Severity / category of the state */
    level?: "info" | "empty" | "error" | "success";
    /** Heading text (required) */
    title: string;
    /** Body text */
    description?: string;
    /** aria-label override; defaults to title */
    label?: string;
    /** Visual element rendered above the title */
    illustration?: JSX.Element;
    /** Call-to-action area rendered after description */
    action?: JSX.Element;
    /** Custom content (replaces default title/description/action layout) */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function InfoState(props: InfoStateProps) {
    const p = withDefaults({ class: "" as const, level: "info" as const }, props);
    const restProps = omit(
        p,
        "class",
        "level",
        "title",
        "description",
        "label",
        "illustration",
        "action",
        "children",
    );
    // Resolved once: reading a JSX prop twice would build it twice.
    const illustration = children(() => p.illustration);
    const action = children(() => p.action);
    return (
        <section
            class={`info-state ${p.class}`}
            role="status"
            aria-label={p.label ?? p.title}
            data-level={attr(p.level)}
            {...restProps}
        >
            {p.children !== undefined ? (
                p.children
            ) : (
                <>
                    {illustration() ? (
                        <div class="info-state-illustration">{illustration()}</div>
                    ) : null}
                    <h2 class="info-state-title">{p.title}</h2>
                    {p.description ? <p class="info-state-description">{p.description}</p> : null}
                    {action() ? <div class="info-state-action">{action()}</div> : null}
                </>
            )}
        </section>
    );
}
