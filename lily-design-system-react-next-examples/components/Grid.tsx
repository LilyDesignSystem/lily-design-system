// Grid component
//
// A headless CSS grid layout container with a configurable column count or
// custom grid-template-columns string. When `columns` is a number, applies
// `repeat({columns}, minmax(0, 1fr))`; when it is a string, uses that string
// as-is for flexible track definitions.
//
// Props:
//   className — string, optional. CSS class name.
//   columns   — number | string, default 12.
//   minColumnWidth — string, optional. CSS length; when set, template is
//             repeat(auto-fit, minmax(min(<W>, 100%), 1fr)) and wins over `columns`.
//   gap       — string, default "1rem". CSS gap value.
//   inlineStyle — boolean, default true. When false, no style attribute is written: the layout is exposed as
//             data-columns, data-min-column-width and data-gap for the consumer's own stylesheet, so the
//             component renders under a Content Security Policy without 'unsafe-inline' styles.
//   children  — ReactNode, required. Grid items.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Grid columns={3} gap="1rem">…</Grid>
//
// Examples:
//
//   <Grid columns={3}>
//     <div>1</div><div>2</div><div>3</div>
//   </Grid>
//
//
//   <Grid columns="200px 1fr 200px" gap="2rem">
//     <aside>Left</aside>
//     <main>Center</main>
//     <aside>Right</aside>
//   </Grid>
//
// Keyboard: None — layout container.
//
// Accessibility:
//   - Purely structural; no ARIA role (use role="grid" only for interactive grids)
//
// Internationalization:
//   - No user-facing strings
//
// Claude rules:
//   - Headless: only inline style is the functional grid layout
//   - inlineStyle={false}: no style attribute at all; the same values go to data-* attributes instead
//
// References:
//   - CSS Grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout

import React from "react";

export interface GridProps {
    className?: string;
    /** Number of equal columns OR custom grid-template-columns string */
    columns?: number | string;
    /** CSS length: fit as many columns as fit, each at least this wide. Wins over `columns`. */
    minColumnWidth?: string;
    /** Gap between cells (CSS value) */
    gap?: string;
    /** false: write no style attribute; expose the layout as data-* for the consumer's stylesheet (strict CSP) */
    inlineStyle?: boolean;
    /** Grid items */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function Grid({
    className = "",
    columns = 12,
    minColumnWidth,
    gap = "1rem",
    inlineStyle = true,
    children,
    ...restProps
}: GridProps) {
    const gridTemplateColumns: string = minColumnWidth
        ? `repeat(auto-fit, minmax(min(${minColumnWidth}, 100%), 1fr))`
        : typeof columns === "number"
          ? `repeat(${columns}, minmax(0, 1fr))`
          : columns;
    return (
        <div
            className={`grid ${className}`}
            data-columns={String(columns)}
            data-min-column-width={minColumnWidth || undefined}
            data-gap={inlineStyle ? undefined : gap}
            style={inlineStyle ? { display: "grid", gridTemplateColumns, gap } : undefined}
            {...restProps}
        >
            {children}
        </div>
    );
}
