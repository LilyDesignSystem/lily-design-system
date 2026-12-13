// SunburstChart component
//
// A headless wrapper for a radial chart showing a hierarchy as concentric rings of arcs. Renders a <figure> holding a
// role="img" graphic wrapper around the consumer-supplied inline <svg>. No
// drawing happens here.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Accessible name of the chart image.
//   children — JSX.Element, required. The inline <svg> (and any extra markup).
//   dataTable — JSX.Element, optional. The accessible table alternative, rendered
//     in <div class="sunburst-chart-data-table">, a SIBLING of the role="img" graphic
//     wrapper: role="img" makes descendants presentational, so a table inside
//     it would be invisible to assistive technology.
//   ...restProps — additional HTML attributes spread onto the <figure>
//
// Markup: <figure class="sunburst-chart"><div class="sunburst-chart-graphic" role="img" aria-label>…svg…</div>[<div class="sunburst-chart-data-table">…</div>]</figure>
//
// Keyboard:
//   None on the graphic; the data table follows native table behaviour.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface SunburstChartProps {
    class?: string;
    /** Accessible name for the chart. */
    label?: string;
    /** The consumer-supplied inline svg. */
    children: JSX.Element;
    /** Optional accessible data table alternative. */
    dataTable?: JSX.Element;
    [key: string]: unknown;
}

export default function SunburstChart(props: SunburstChartProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children", "dataTable");
    return (
        <figure
            class={`sunburst-chart ${p.class}`}
            {...restProps}
        >
            <div
                class="sunburst-chart-graphic"
                role="img"
                aria-label={p.label}
            >
                {p.children}
            </div>
            {p.dataTable !== undefined && p.dataTable !== null && (
                <div class="sunburst-chart-data-table">{p.dataTable}</div>
            )}
        </figure>
    );
}
