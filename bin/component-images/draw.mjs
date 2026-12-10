// Drawing kit for the component card images (bin/generate-component-images).
//
// Every image is 600 by 400, abstract and wordless: a gray canvas, white surfaces with a soft shadow, gray bars
// standing for text, and one accent colour on the part that shows what the component is for. No text is drawn, so an
// image needs no translation. The colours are classes, so one <style> block gives each image a light and a dark form
// (prefers-color-scheme).

const n = (v) => Math.round(v * 10) / 10;

/** A rectangle. Classes: bg, s (surface), m (muted bar), d (strong bar), a (accent), w (on accent), t (track),
 *  f (field: surface with an outline), af (field with the accent outline), g (dashed outline). */
export const rect = (c, x, y, w, h, rx = 8, extra = "") =>
    `<rect class="${c}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(Math.min(rx, w / 2, h / 2))}"${extra}/>`;
/** A white surface with the shared shadow. */
export const card = (x, y, w, h, rx = 14) => rect("s", x, y, w, h, rx, ' filter="url(#sh)"');
/** A bar standing for a line of text. */
export const ln = (x, y, w, c = "m", h = 10) => rect(c, x, y, w, h, h / 2);
export const dot = (c, x, y, r) => `<circle class="${c}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`;
/** A stroked path. Classes: o (outline gray), k (strong gray), ak (accent), wk (on accent). */
export const path = (c, d, sw = 6) => `<path class="${c}" d="${d}" stroke-width="${sw}"/>`;
/** A filled shape from a path. */
export const shape = (c, d) => `<path class="${c}" d="${d}"/>`;
export const group = (transform, inner) => `<g transform="${transform}">${inner}</g>`;
export const fade = (inner, opacity = 0.45) => `<g opacity="${opacity}">${inner}</g>`;

// Glyphs, centred on (x, y), about 2s wide.
export const check = (x, y, s = 10, c = "ak", sw = 6) =>
    path(c, `M${n(x - s)} ${n(y)}l${n(s * 0.7)} ${n(s * 0.7)}l${n(s * 1.3)}-${n(s * 1.4)}`, sw);
export const cross = (x, y, s = 9, c = "k", sw = 6) =>
    path(
        c,
        `M${n(x - s)} ${n(y - s)}l${2 * s} ${2 * s}M${n(x + s)} ${n(y - s)}l-${2 * s} ${2 * s}`,
        sw,
    );
export const plus = (x, y, s = 10, c = "k", sw = 6) =>
    path(c, `M${n(x - s)} ${n(y)}h${2 * s}M${n(x)} ${n(y - s)}v${2 * s}`, sw);
export const minus = (x, y, s = 10, c = "k", sw = 6) =>
    path(c, `M${n(x - s)} ${n(y)}h${2 * s}`, sw);
export const chev = (x, y, dir = "r", s = 8, c = "k", sw = 6) =>
    path(
        c,
        {
            r: `M${n(x - s / 2)} ${n(y - s)}l${s} ${s}l-${s} ${s}`,
            l: `M${n(x + s / 2)} ${n(y - s)}l-${s} ${s}l${s} ${s}`,
            d: `M${n(x - s)} ${n(y - s / 2)}l${s} ${s}l${s}-${s}`,
            u: `M${n(x - s)} ${n(y + s / 2)}l${s}-${s}l${s} ${s}`,
        }[dir],
        sw,
    );
export const arrow = (x, y, dir = "r", s = 12, c = "k", sw = 6) =>
    path(
        c,
        {
            r: `M${n(x - s)} ${n(y)}h${2 * s}m-${n(s * 0.7)}-${n(s * 0.7)}l${n(s * 0.7)} ${n(s * 0.7)}l-${n(s * 0.7)} ${n(s * 0.7)}`,
            l: `M${n(x + s)} ${n(y)}h-${2 * s}m${n(s * 0.7)}-${n(s * 0.7)}l-${n(s * 0.7)} ${n(s * 0.7)}l${n(s * 0.7)} ${n(s * 0.7)}`,
            d: `M${n(x)} ${n(y - s)}v${2 * s}m-${n(s * 0.7)}-${n(s * 0.7)}l${n(s * 0.7)} ${n(s * 0.7)}l${n(s * 0.7)}-${n(s * 0.7)}`,
            u: `M${n(x)} ${n(y + s)}v-${2 * s}m-${n(s * 0.7)} ${n(s * 0.7)}l${n(s * 0.7)}-${n(s * 0.7)}l${n(s * 0.7)} ${n(s * 0.7)}`,
        }[dir],
        sw,
    );
export const search = (x, y, s = 10, c = "k", sw = 5) =>
    `<circle class="${c}" cx="${n(x - s * 0.2)}" cy="${n(y - s * 0.2)}" r="${n(s * 0.75)}" stroke-width="${sw}"/>` +
    path(c, `M${n(x + s * 0.4)} ${n(y + s * 0.4)}l${n(s * 0.6)} ${n(s * 0.6)}`, sw);
export const ring = (c, x, y, r, sw = 5) =>
    `<circle class="${c}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}" stroke-width="${sw}"/>`;
export const clock = (x, y, s = 12, c = "k", sw = 5) =>
    ring(c, x, y, s, sw) +
    path(c, `M${n(x)} ${n(y - s * 0.55)}v${n(s * 0.55)}l${n(s * 0.4)} ${n(s * 0.3)}`, sw);
export const calendar = (x, y, s = 12, c = "k", sw = 5) =>
    `<rect class="${c}" x="${n(x - s)}" y="${n(y - s * 0.8)}" width="${2 * s}" height="${n(s * 1.8)}" rx="3" stroke-width="${sw}"/>` +
    path(
        c,
        `M${n(x - s)} ${n(y - s * 0.2)}h${2 * s}M${n(x - s * 0.5)} ${n(y - s * 1.1)}v${n(s * 0.5)}M${n(x + s * 0.5)} ${n(y - s * 1.1)}v${n(s * 0.5)}`,
        sw,
    );
export const user = (x, y, s = 12, c = "d") =>
    dot(c, x, y - s * 0.45, s * 0.5) +
    shape(c, `M${n(x - s)} ${n(y + s)}a${s} ${n(s * 0.9)} 0 0 1 ${2 * s} 0z`);
export const star = (x, y, s = 12, c = "a") => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.45 : s;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        pts.push(`${n(x + r * Math.cos(a))},${n(y + r * Math.sin(a))}`);
    }
    return `<polygon class="${c}" points="${pts.join(" ")}"/>`;
};
export const picture = (x, y, w, h, c = "t") =>
    rect(c, x, y, w, h, 8) +
    dot("m", x + w * 0.28, y + h * 0.32, Math.min(w, h) * 0.11) +
    shape(
        "m",
        `M${n(x + w * 0.12)} ${n(y + h * 0.86)}l${n(w * 0.26)}-${n(h * 0.34)}l${n(w * 0.16)} ${n(h * 0.18)}l${n(w * 0.14)}-${n(h * 0.26)}l${n(w * 0.22)} ${n(h * 0.42)}z`,
    );
export const triangle = (x, y, s = 14, c = "a") =>
    shape(c, `M${n(x)} ${n(y - s)}l${s} ${n(s * 1.8)}h-${2 * s}z`);
export const info = (x, y, s = 14, c = "a") =>
    dot(c, x, y, s) +
    rect("w", x - 2.5, y - s * 0.15, 5, s * 0.7, 2) +
    dot("w", x, y - s * 0.48, 3);
export const warn = (x, y, s = 14, c = "a") =>
    triangle(x, y - 2, s, c) +
    rect("w", x - 2.5, y - s * 0.4, 5, s * 0.7, 2) +
    dot("w", x, y + s * 0.6, 3);
export const lock = (x, y, s = 10, c = "k", sw = 5) =>
    rect("d", x - s, y - s * 0.1, 2 * s, s * 1.3, 3) +
    path(
        c,
        `M${n(x - s * 0.55)} ${n(y - s * 0.1)}v-${n(s * 0.5)}a${n(s * 0.55)} ${n(s * 0.55)} 0 0 1 ${n(s * 1.1)} 0v${n(s * 0.5)}`,
        sw,
    );
export const eye = (x, y, s = 12, c = "k", sw = 5) =>
    path(
        c,
        `M${n(x - s)} ${n(y)}q${s}-${n(s * 1.2)} ${2 * s} 0q-${s} ${n(s * 1.2)}-${2 * s} 0z`,
        sw,
    ) + dot("d", x, y, s * 0.3);
export const link = (x, y, s = 10, c = "k", sw = 5) =>
    rect(c, x - s * 1.3, y - s * 0.5, s * 1.5, s, s / 2, ` stroke-width="${sw}"`) +
    rect(c, x - s * 0.2, y - s * 0.5, s * 1.5, s, s / 2, ` stroke-width="${sw}"`);
export const pin = (x, y, s = 12, c = "d") =>
    shape(
        c,
        `M${n(x)} ${n(y + s)}q-${n(s * 0.9)}-${n(s * 0.9)}-${n(s * 0.9)}-${n(s * 1.3)}a${n(s * 0.9)} ${n(s * 0.9)} 0 0 1 ${n(s * 1.8)} 0q0 ${n(s * 0.4)}-${n(s * 0.9)} ${n(s * 1.3)}z`,
    ) + dot("s", x, y - s * 0.3, s * 0.3);
export const doc = (x, y, s = 14, c = "f") =>
    shape(
        c,
        `M${n(x - s * 0.75)} ${n(y - s)}h${n(s)}l${n(s * 0.5)} ${n(s * 0.5)}v${n(s * 1.5)}h-${n(s * 1.5)}z`,
    ) +
    ln(x - s * 0.4, y - s * 0.1, s * 0.8, "m", 4) +
    ln(x - s * 0.4, y + s * 0.35, s * 0.8, "m", 4);
export const folder = (x, y, s = 14, c = "d") =>
    shape(
        c,
        `M${n(x - s)} ${n(y - s * 0.7)}h${n(s * 0.8)}l${n(s * 0.3)} ${n(s * 0.3)}h${n(s * 0.9)}v${n(s * 1.1)}h-${2 * s}z`,
    );
export const upload = (x, y, s = 12, c = "k", sw = 5) =>
    arrow(x, y - s * 0.2, "u", s * 0.8, c, sw) + path(c, `M${n(x - s)} ${n(y + s)}h${2 * s}`, sw);
export const download = (x, y, s = 12, c = "k", sw = 5) =>
    arrow(x, y - s * 0.2, "d", s * 0.8, c, sw) + path(c, `M${n(x - s)} ${n(y + s)}h${2 * s}`, sw);
export const dots = (x, y, c = "d", gap = 12, r = 3.5, count = 3) =>
    Array.from({ length: count }, (_, i) => dot(c, x + (i - (count - 1) / 2) * gap, y, r)).join("");
export const grip = (x, y, c = "m") =>
    [0, 1, 2]
        .map((i) => dot(c, x - 5, y - 10 + i * 10, 3) + dot(c, x + 5, y - 10 + i * 10, 3))
        .join("");
export const bell = (x, y, s = 12, c = "d") =>
    shape(
        c,
        `M${n(x - s)} ${n(y + s * 0.6)}q${n(s * 0.3)}-${n(s * 0.3)} ${n(s * 0.3)}-${n(s)}a${n(s * 0.7)} ${n(s * 0.7)} 0 0 1 ${n(s * 1.4)} 0q0 ${n(s * 0.7)} ${n(s * 0.3)} ${n(s)}z`,
    ) + dot(c, x, y + s * 0.95, s * 0.25);
export const heart = (x, y, s = 12, c = "a") =>
    shape(
        c,
        `M${n(x)} ${n(y + s * 0.9)}l-${n(s)}-${n(s)}a${n(s * 0.55)} ${n(s * 0.55)} 0 0 1 ${n(s)}-${n(s * 0.6)}a${n(s * 0.55)} ${n(s * 0.55)} 0 0 1 ${n(s)} ${n(s * 0.6)}z`,
    );
export const face = (x, y, s, mood = 0, c = "k", sw = 4) =>
    ring(c, x, y, s, sw) +
    dot("d", x - s * 0.35, y - s * 0.25, s * 0.1) +
    dot("d", x + s * 0.35, y - s * 0.25, s * 0.1) +
    path(
        c,
        `M${n(x - s * 0.45)} ${n(y + s * 0.35)}q${n(s * 0.45)} ${n(s * 0.45 * mood)} ${n(s * 0.9)} 0`,
        sw,
    );
export const play = (x, y, s = 12, c = "w") =>
    shape(c, `M${n(x - s * 0.6)} ${n(y - s)}l${n(s * 1.5)} ${s}l-${n(s * 1.5)} ${s}z`);
export const cursor = (x, y, c = "d") => shape(c, `M${n(x)} ${n(y)}l0 22l6-6l5 11l4-2l-5-11h8z`);
export const caret = (x, y, h = 24, c = "a") => rect(c, x, y - h / 2, 3, h, 1.5);

const STYLE =
    ".bg{fill:#e3e5ec}.s{fill:#fff}.m{fill:#d3d7e0}.d{fill:#8b93a3}.a{fill:#2563eb}.w{fill:#fff}.t{fill:#eef0f4}" +
    ".f{fill:#fff;stroke:#b3b9c6;stroke-width:3}.af{fill:#fff;stroke:#2563eb;stroke-width:4}" +
    ".c1{fill:#dc2626}.c2{fill:#f59e0b}.c3{fill:#16a34a}.c4{fill:#2563eb}.c5{fill:#ea580c}.c6{fill:#eab308}" +
    ".g{fill:none;stroke:#b3b9c6;stroke-width:3;stroke-dasharray:9 7}" +
    ".o,.k,.ak,.wk{fill:none;stroke-linecap:round;stroke-linejoin:round}.o{stroke:#b3b9c6}.k{stroke:#8b93a3}.ak{stroke:#2563eb}.wk{stroke:#fff}" +
    "@media (prefers-color-scheme:dark){.bg{fill:#1d2026}.s{fill:#2d313a}.m{fill:#474c58}.d{fill:#8a93a4}.a{fill:#7aa7ff}.w{fill:#10131a}.t{fill:#25282f}" +
    ".f{fill:#2d313a;stroke:#5c6474}.af{fill:#2d313a;stroke:#7aa7ff}.g{stroke:#5c6474}.o{stroke:#5c6474}.k{stroke:#8a93a4}.ak{stroke:#7aa7ff}.wk{stroke:#10131a}}";

/** The whole SVG file for one image. */
export function svg(title, inner) {
    return (
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">` +
        `<title>${title}</title><style>${STYLE}</style>` +
        `<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#111827" flood-opacity=".14"/></filter></defs>` +
        `<rect class="bg" width="600" height="400"/>${inner}</svg>\n`
    );
}
