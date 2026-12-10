// Shared layouts for the recipes: a labelled field, a button, a row of a list, a panel.
import { card, dot, ln, rect } from "./draw.mjs";

/** A labelled field, 300 wide, with whatever is drawn inside it. */
export const field = (inner = "", cls = "f") =>
    ln(150, 126, 110, "d", 12) + rect(cls, 150, 154, 300, 68, 10) + inner;
/** Typed or placeholder text inside the field. */
export const typed = (w = 120, c = "m") => ln(172, 183, w, c, 10);
/** Where a glyph sits at the end of the field. */
export const GX = 420;
export const GY = 188;
/** A button: accent by default. */
export const button = (x, y, w, h = 56, c = "a", inner = "") =>
    rect(c, x, y, w, h, 10, c === "s" ? ' filter="url(#sh)"' : "") + inner;
/** A centred panel to draw a component on. */
export const panel = (w = 360, h = 220, rx = 14) => card(300 - w / 2, 200 - h / 2, w, h, rx);
/** Rows of a list: marker(x, y, i) then a bar, from y0 every dy. */
export const rows = (
    count,
    marker,
    { x = 170, y0 = 120, dy = 44, w = [220, 180, 200, 150, 190], c = "m" } = {},
) =>
    Array.from(
        { length: count },
        (_, i) => marker(x, y0 + i * dy, i) + ln(x + 34, y0 + i * dy - 5, w[i % w.length], c),
    ).join("");
export const bullet = (x, y) => dot("d", x + 8, y, 5);
