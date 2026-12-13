// AiLabel component
//
// A headless inline indicator that communicates the presence of AI-generated
// content and provides a pathway to AI explainability. Renders a <span> element
// with visible text and accessible labelling. Used wherever AI is generating,
// modifying, or enhancing content to reinforce AI transparency, accountability,
// and explainability.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional, no default. Accessible name via aria-label.
//   text — string, required. No default: the words are yours. Visible text displayed inside the indicator.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <AiLabel text="AI" label="AI generated content" />
//   <AiLabel text="AI generated" label="AI generated content" />
//
// Examples:
//   <p>This summary was created by <AiLabel text="AI" label="Artificial intelligence" /> based on your documents.</p>
//
// Keyboard:
//   - None at component level; wrap in <button> for interactive explainability
//
// Accessibility:
//   - aria-label provides an accessible name for the AI indicator
//
// Internationalization:
//   - The text and label props are the only user-facing strings
//   - Consumer provides localized values for both props
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Renders a bare <span> — no wrapper elements
//
// References:
//   - Carbon Design System AI Label: https://carbondesignsystem.com/components/ai-label/usage/

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface AiLabelProps {
    class?: string;
    /** Accessible name for the indicator. */
    label?: string;
    /** Visible text displayed. */
    text: string;
    [key: string]: unknown;
}

export default function AiLabel(props: AiLabelProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "text");
    return (
        <span
            class={`ai-label ${p.class}`}
            role="img"
            aria-label={p.label}
            {...restProps}
        >
            {p.text}
        </span>
    );
}
