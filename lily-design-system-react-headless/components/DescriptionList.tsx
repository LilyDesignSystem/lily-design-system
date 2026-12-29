// DescriptionList component
//
// A list of terms and their descriptions. Renders a <dl> with the `description-list` hook; items are
// DescriptionListItem.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional. Accessible name for the list, via aria-label.
//   children — React.ReactNode, required. The DescriptionListItem children.
//   ...restProps — additional HTML attributes spread onto the root <dl>.
//
// Syntax:
//   <DescriptionList>…</DescriptionList>
//
// Examples:
//   <DescriptionList><DescriptionListItem><dt>Term</dt><dd>Description</dd></DescriptionListItem></DescriptionList>
//
// Keyboard:
//   - None -- not interactive; any interactive children handle their own keys
//
// Accessibility:
//   - aria-label comes from `label` when given
//
// Internationalization:
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//
// References:
//   - MDN <dl>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl

export interface DescriptionListProps {
    className?: string;
    label?: string;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function DescriptionList({
    className = "",
    label = undefined,
    children,
    ...restProps
}: DescriptionListProps) {
    return (
        <dl
            className={`description-list ${className}`}
            aria-label={label}
            {...restProps}
        >
            {children}
        </dl>
    );
}
