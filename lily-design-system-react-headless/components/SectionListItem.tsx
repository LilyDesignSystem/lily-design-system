// SectionListItem component
//
// One item in a SectionList. Renders an <li> with the `section-list-item` hook.
//
// Props:
//   className — string, optional. CSS class name.
//   children — React.ReactNode, required. The content.
//   ...restProps — additional HTML attributes spread onto the root <li>.
//
// Syntax:
//   <SectionListItem current>…</SectionListItem>
//
// Examples:
//   <SectionListItem current><a href="#one" aria-current="location">One</a></SectionListItem>
//
// Keyboard:
//   - None -- not interactive; any interactive children handle their own keys
//
// Accessibility:
//   - Native <li> semantics; the link inside the item carries its own name
//   - Put aria-current on the link inside the item to mark the current section
//
// Internationalization:
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//
// References:
//   - MDN <li>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li

export interface SectionListItemProps {
    className?: string;
    current?: boolean;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function SectionListItem({
    className = "",
    current = false,
    children,
    ...restProps
}: SectionListItemProps) {
    return (
        <li
            className={`section-list-item ${className}`}
            data-current={current ? "" : undefined}
            {...restProps}
        >
            {children}
        </li>
    );
}
