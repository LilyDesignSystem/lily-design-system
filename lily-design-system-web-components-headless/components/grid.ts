// Grid component
//
// A headless CSS grid layout container with a configurable number of
// columns and gap. The custom element stands in for the wrapper div
// directly (see lib/dom-utils.applySelfClassName).
//
// DEVIATION FROM THE CANONICAL CONTRACT (flagged, not hidden): see
// flex-stack.ts's deviation note for the full reasoning — the canonical
// contract and every other port apply `display: grid` /
// `grid-template-columns` / `gap` as an inline style, which this
// package's own AGENTS.md forbids adding as a second unapproved
// exception to the FloatButton-only inline-style rule. This
// implementation exposes `columns`/`gap` only via data-columns/data-gap
// for a consumer stylesheet to key off. Flagged for a maintainer
// decision on whether to add the inline-style exception catalog-wide.
//
// Attributes:
//   columns — number or custom grid-template-columns string, default
//     "12". Exposed via data-columns verbatim (NOT expanded into
//     `repeat(N, minmax(0, 1fr))` inline style — see above).
//   min-column-width — optional CSS length. When set, the generated template
//     `repeat(auto-fit, minmax(min(<W>, 100%), 1fr))` is exposed as the CSS
//     custom property `--grid-template-columns` (a custom property is the
//     sanctioned inline-style channel; no raw property is set) and
//     data-min-column-width mirrors <W>. Consumer CSS applies it with
//     `grid-template-columns: var(--grid-template-columns)`. Wins over columns.
//   gap — default "1rem". Exposed via data-gap.
//   inline-style — default true. inline-style="false" writes no style attribute at all, not even the
//     --grid-template-columns custom property: the layout is data-columns, data-min-column-width and data-gap only,
//     for the consumer's stylesheet, so a server-rendered element passes a Content Security Policy without
//     'unsafe-inline' styles (tasks.md P96-T28).
//
// References:
//   - components/grid/index.md (canonical contract)
//   - MDN CSS grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout

import { applySelfClassName } from "../lib/dom-utils.js";

export class Grid extends HTMLElement {
    #built = false;

    // A change to columns, min-column-width, gap or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["columns", "min-column-width", "gap", "inline-style", "class"];
    }

    attributeChangedCallback(): void {
        if (this.#built) this.#apply();
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;
        this.#apply();
    }

    #apply(): void {
        if (!this.classList.contains("grid")) applySelfClassName(this, "grid");
        this.setAttribute("data-columns", this.getAttribute("columns") ?? "12");
        const min = this.getAttribute("min-column-width");
        const inlineStyle = this.getAttribute("inline-style") !== "false";
        if (min) this.setAttribute("data-min-column-width", min);
        else this.removeAttribute("data-min-column-width");
        if (min && inlineStyle) {
            this.style.setProperty(
                "--grid-template-columns",
                `repeat(auto-fit, minmax(min(${min}, 100%), 1fr))`,
            );
        } else {
            this.style.removeProperty("--grid-template-columns");
            if (!this.style.length) this.removeAttribute("style");
        }
        this.setAttribute("data-gap", this.getAttribute("gap") ?? "1rem");
    }
}
