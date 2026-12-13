// CandlestickChart component
//
// A headless wrapper for a financial chart showing open, high, low and close values for each period as candles. Renders a <figure> holding a
// role="img" graphic wrapper around the consumer-supplied inline <svg>. No
// drawing happens here.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Accessible name of the chart image.
//   children — JSX.Element, required. The inline <svg> (and any extra markup).
//   dataTable — JSX.Element, optional. The accessible table alternative, rendered
//     in <div class="candlestick-chart-data-table">, a SIBLING of the role="img" graphic
//     wrapper: role="img" makes descendants presentational, so a table inside
//     it would be invisible to assistive technology.
//   ...restProps — additional HTML attributes spread onto the <figure>
//
// Markup: <figure class="candlestick-chart"><div class="candlestick-chart-graphic" role="img" aria-label>…svg…</div>[<div class="candlestick-chart-data-table">…</div>]</figure>
//
// Keyboard:
//   None on the graphic; the data table follows native table behaviour.

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface CandlestickChartProps {
    class?: string;
    /** Accessible name for the chart. */
    label?: string;
    /** The consumer-supplied inline svg. */
    children: JSX.Element;
    /** Optional accessible data table alternative. */
    dataTable?: JSX.Element;
    [key: string]: unknown;
}

export default function CandlestickChart(props: CandlestickChartProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children", "dataTable");
    return (
        <figure
            class={`candlestick-chart ${p.class}`}
            {...restProps}
        >
            <div
                class="candlestick-chart-graphic"
                role="img"
                aria-label={p.label}
            >
                {p.children}
            </div>
            {p.dataTable !== undefined && p.dataTable !== null && (
                <div class="candlestick-chart-data-table">{p.dataTable}</div>
            )}
        </figure>
    );
}
