// Recipes: tables and their parts, calendars, charts, figures and images.
import * as D from "./draw.mjs";
import { panel } from "./kit.mjs";
const { rect, card, ln, dot, path, shape, ring, check, chev, fade } = D;

// A table is a 380 by 240 grid: a head row, four body rows, a foot row.
const X = 110,
    Y = 80,
    TW = 380,
    RH = 40;
const rowY = (r) => Y + r * RH;
const grid = (cols, body) =>
    card(X, Y, TW, RH * 6, 10) +
    rect("t", X, Y, TW, RH, 10) +
    rect("t", X, Y + RH - 12, TW, 12, 0) +
    rect("t", X, rowY(5), TW, RH, 10) +
    rect("t", X, rowY(5), TW, 12, 0) +
    path("o", [1, 2, 3, 4, 5].map((r) => `M${X} ${rowY(r)}h${TW}`).join(""), 2) +
    body(cols);
const cell = (cols, c, r, inner) => inner(X + (TW / cols) * c, rowY(r), TW / cols);
const each = (cols, rowsList, inner) =>
    rowsList
        .map((r) =>
            Array.from({ length: cols }, (_, c) =>
                cell(cols, c, r, (x, y, w) => inner(x, y, w, c, r)),
            ).join(""),
        )
        .join("");
const KIND = {
    table: () =>
        grid(
            4,
            (n) =>
                each(n, [0], (x, y, w) => ln(x + 14, y + 15, w - 40, "d")) +
                each(n, [1, 2, 3, 4], (x, y, w, c, r) =>
                    ln(x + 14, y + 15, w - 34 - ((c + r) % 3) * 12),
                ) +
                each(n, [5], (x, y, w, c) => (c ? "" : ln(x + 14, y + 15, w - 30, "d"))),
        ),
    "data-table": () =>
        grid(
            4,
            (n) =>
                each(n, [0], (x, y, w, c) =>
                    c
                        ? ln(x + 14, y + 15, w - 52, "d") +
                          chev(x + w - 22, y + 20, c === 1 ? "u" : "d", 5, c === 1 ? "ak" : "k", 3)
                        : rect("f", x + 16, y + 11, 18, 18, 4),
                ) +
                each(n, [1, 2, 3, 4], (x, y, w, c, r) =>
                    c
                        ? ln(x + 14, y + 15, w - 34 - ((c + r) % 3) * 12)
                        : rect(r === 2 ? "a" : "f", x + 16, y + 11, 18, 18, 4),
                ) +
                ln(X + 14, rowY(5) + 15, 90) +
                rect("f", X + 300, rowY(5) + 8, 24, 24, 5) +
                rect("a", X + 330, rowY(5) + 8, 24, 24, 5),
        ),
    "calendar-table": () =>
        grid(
            7,
            (n) =>
                each(n, [0], (x, y, w) => ln(x + 12, y + 15, w - 24, "d", 8)) +
                each(n, [1, 2, 3, 4], (x, y, w, c, r) =>
                    dot(
                        c === 3 && r === 2 ? "a" : "m",
                        x + w / 2,
                        y + 20,
                        c === 3 && r === 2 ? 13 : 6,
                    ),
                ) +
                ln(X + 14, rowY(5) + 15, 110),
        ),
    "gantt-table": () =>
        grid(
            1,
            () =>
                path("o", `M${X + 110} ${Y}v${RH * 6}`, 2) +
                [1, 2, 3, 4]
                    .map(
                        (r) =>
                            ln(X + 14, rowY(r) + 15, 70) +
                            rect(
                                r % 2 ? "a" : "d",
                                X + 130 + (r - 1) * 46,
                                rowY(r) + 10,
                                90 + (r % 2) * 30,
                                20,
                                6,
                            ),
                    )
                    .join("") +
                ln(X + 14, Y + 15, 70, "d") +
                [0, 1, 2, 3].map((i) => ln(X + 130 + i * 62, Y + 15, 36, "d", 8)).join("") +
                ln(X + 14, rowY(5) + 15, 70, "d"),
        ),
    "kanban-table": () =>
        grid(
            3,
            (n) =>
                path("o", [1, 2].map((c) => `M${X + (TW / 3) * c} ${Y}v${RH * 6}`).join(""), 2) +
                each(n, [0], (x, y, w) => ln(x + 14, y + 15, w - 60, "d")) +
                each(n, [1, 2, 3], (x, y, w, c, r) =>
                    r - 1 <= 2 - c
                        ? rect(c === 1 && r === 1 ? "a" : "t", x + 10, y + 5, w - 20, 30, 6)
                        : "",
                ) +
                each(n, [5], (x, y, w) => ln(x + 14, y + 15, 30, "m", 8)),
        ),
};
const cols = {
    table: 4,
    "data-table": 4,
    "calendar-table": 7,
    "gantt-table": 4,
    "kanban-table": 3,
};
const mark = (x, y, w, h) => rect("ak", x - 4, y - 4, w + 8, h + 8, 8, ' stroke-width="5"');
const PART = {
    head: () => mark(X, Y, TW, RH),
    body: () => mark(X, rowY(1), TW, RH * 4),
    foot: () => mark(X, rowY(5), TW, RH),
    row: () => mark(X, rowY(2), TW, RH),
    th: (n) => mark(X + TW / n, Y, TW / n, RH),
    td: (n) => mark(X + TW / n, rowY(2), TW / n, RH),
};
const tableParts = {};
for (const kind of Object.keys(KIND)) {
    const gantt = kind === "gantt-table";
    tableParts[kind] = KIND[kind];
    for (const [part, name] of [
        ["head", gantt ? "thead" : "head"],
        ["body", gantt ? "tbody" : "body"],
        ["foot", gantt ? "tfoot" : "foot"],
        ["row", gantt ? "tr" : "row"],
        ["th", "th"],
        ["td", "td"],
    ])
        tableParts[`${kind}-${name}`] = () => fade(KIND[kind](), 0.6) + PART[part](cols[kind]);
}

const axes = () => path("o", "M120 90v220h370", 4);
const poly = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
const LINE = [
    [140, 260],
    [200, 210],
    [260, 230],
    [320, 150],
    [380, 170],
    [460, 110],
];
const wedge = (cx, cy, r, a0, a1, c, r0 = 0) => {
    const p = (r, a) =>
        [cx + r * Math.cos(a), cy + r * Math.sin(a)].map((v) => Math.round(v * 10) / 10).join(" ");
    const big = a1 - a0 > Math.PI ? 1 : 0;
    return shape(
        c,
        r0
            ? `M${p(r, a0)}A${r} ${r} 0 ${big} 1 ${p(r, a1)}L${p(r0, a1)}A${r0} ${r0} 0 ${big} 0 ${p(r0, a0)}z`
            : `M${cx} ${cy}L${p(r, a0)}A${r} ${r} 0 ${big} 1 ${p(r, a1)}z`,
    );
};
const T = Math.PI * 2;

export default {
    ...tableParts,
    "calendar-year-table": () =>
        panel(420, 300) +
        Array.from({ length: 12 }, (_, i) => {
            const x = 112 + (i % 4) * 98,
                y = 74 + Math.floor(i / 4) * 90;
            return (
                ln(x, y, 40, i === 5 ? "a" : "d", 8) +
                Array.from({ length: 12 }, (_, j) =>
                    dot("m", x + 6 + (j % 4) * 18, y + 24 + Math.floor(j / 4) * 16, 4),
                ).join("")
            );
        }).join(""),
    "calendar-month-table": () =>
        panel(420, 300) +
        ln(112, 70, 120, "d", 14) +
        Array.from({ length: 35 }, (_, i) => {
            const x = 112 + (i % 7) * 55,
                y = 104 + Math.floor(i / 7) * 46;
            return rect(i === 17 ? "a" : "t", x, y, 47, 38, 6);
        }).join(""),
    "calendar-week-table": () =>
        panel(420, 300) +
        Array.from(
            { length: 7 },
            (_, i) =>
                ln(116 + i * 55, 70, 36, i === 2 ? "a" : "d", 8) +
                rect("t", 112 + i * 55, 92, 47, 238, 6),
        ).join("") +
        rect("a", 222, 130, 47, 70, 6) +
        rect("d", 112, 190, 47, 50, 6) +
        rect("m", 387, 110, 47, 90, 6),
    "calendar-day-table": () =>
        panel(300, 300) +
        ln(172, 70, 110, "d", 14) +
        [0, 1, 2, 3, 4]
            .map(
                (i) => ln(172, 104 + i * 48, 26, "m", 8) + path("o", `M210 ${108 + i * 48}h220`, 2),
            )
            .join("") +
        rect("a", 216, 114, 208, 80, 8) +
        ln(230, 128, 100, "w") +
        rect("t", 216, 258, 208, 40, 8),
    "calendar-range-picker": () =>
        panel(420, 300) +
        ln(112, 70, 120, "d", 14) +
        chev(470, 76, "r", 6, "k", 4) +
        chev(440, 76, "l", 6, "k", 4) +
        Array.from({ length: 35 }, (_, i) => {
            const x = 112 + (i % 7) * 55,
                y = 104 + Math.floor(i / 7) * 46,
                on = i >= 10 && i <= 18;
            return (
                (on ? rect("t", x - 4, y + 4, 55, 30, 0) : "") +
                dot(i === 10 || i === 18 ? "a" : "m", x + 23, y + 19, i === 10 || i === 18 ? 15 : 5)
            );
        }).join(""),

    "line-chart": () =>
        panel(430, 280) +
        axes() +
        path("ak", poly(LINE), 6) +
        LINE.map(([x, y]) => dot("s", x, y, 7) + ring("ak", x, y, 7, 4)).join(""),
    "area-chart": () =>
        panel(430, 280) +
        axes() +
        fade(shape("a", poly(LINE) + "L460 308L140 308z"), 0.25) +
        path("ak", poly(LINE), 6),
    "bar-chart": () =>
        panel(430, 280) +
        axes() +
        [300, 220, 260, 150]
            .map((w, i) => rect(i === 0 ? "a" : "d", 124, 106 + i * 50, w, 30, 4))
            .join(""),
    "column-chart": () =>
        panel(430, 280) +
        axes() +
        [120, 180, 90, 200, 150]
            .map((h, i) => rect(i === 3 ? "a" : "d", 150 + i * 66, 308 - h, 40, h, 4))
            .join(""),
    "scatter-chart": () =>
        panel(430, 280) +
        axes() +
        [
            [160, 250],
            [200, 200],
            [230, 240],
            [270, 180],
            [300, 210],
            [340, 140],
            [380, 170],
            [420, 120],
            [450, 150],
        ]
            .map(([x, y], i) => dot(i % 3 ? "d" : "a", x, y, 9))
            .join(""),
    "composed-chart": () =>
        panel(430, 280) +
        axes() +
        [90, 140, 110, 170, 130]
            .map((h, i) => rect("m", 150 + i * 66, 308 - h, 40, h, 4))
            .join("") +
        path("ak", "M170 190L236 150L302 170L368 110L434 140", 6),
    "candlestick-chart": () =>
        panel(430, 280) +
        axes() +
        [
            [150, 200, 120, 70],
            [210, 170, 90, 50],
            [270, 190, 130, 60],
            [330, 140, 80, 40],
            [390, 120, 100, 70],
        ]
            .map(
                ([x, top, wick, h], i) =>
                    path(i % 2 ? "k" : "ak", `M${x + 15} ${top - 20}v${wick + 30}`, 4) +
                    rect(i % 2 ? "d" : "a", x, top, 30, h, 3),
            )
            .join(""),
    "pie-chart": () =>
        panel(300, 280) +
        wedge(300, 200, 110, -T / 4, T * 0.15, "a") +
        wedge(300, 200, 110, T * 0.15, T * 0.45, "d") +
        wedge(300, 200, 110, T * 0.45, T * 0.75, "m"),
    "ring-chart": () =>
        panel(300, 280) +
        wedge(300, 200, 110, -T / 4, T * 0.2, "a", 64) +
        wedge(300, 200, 110, T * 0.2, T * 0.5, "d", 64) +
        wedge(300, 200, 110, T * 0.5, T * 0.75, "m", 64) +
        ln(272, 195, 56, "d"),
    "sunburst-chart": () =>
        panel(300, 280) +
        dot("a", 300, 200, 30) +
        wedge(300, 200, 72, -T / 4, T * 0.1, "d", 36) +
        wedge(300, 200, 72, T * 0.1, T * 0.42, "m", 36) +
        wedge(300, 200, 72, T * 0.42, T * 0.75, "d", 36) +
        wedge(300, 200, 112, -T / 4, -T * 0.08, "m", 78) +
        wedge(300, 200, 112, -T * 0.08, T * 0.1, "a", 78) +
        wedge(300, 200, 112, T * 0.1, T * 0.3, "m", 78) +
        wedge(300, 200, 112, T * 0.45, T * 0.6, "d", 78),
    "gauge-chart": () =>
        panel(360, 240) +
        path("o", "M190 250a110 110 0 0 1 220 0", 26) +
        path("ak", "M190 250a110 110 0 0 1 172-91", 26) +
        path("k", "M300 250l52-76", 7) +
        dot("d", 300, 250, 13),
    "radar-chart": () =>
        panel(320, 290) +
        [100, 66, 33]
            .map((r) =>
                path(
                    "o",
                    poly(
                        Array.from({ length: 5 }, (_, i) => [
                            Math.round(300 + r * Math.sin((T / 5) * i)),
                            Math.round(204 - r * Math.cos((T / 5) * i)),
                        ]),
                    ) + "z",
                    3,
                ),
            )
            .join("") +
        fade(shape("a", "M300 124L372 186L340 268L270 250L226 180z"), 0.3) +
        path("ak", "M300 124L372 186L340 268L270 250L226 180z", 5),
    "funnel-chart": () =>
        panel(380, 290) +
        [
            [330, "a"],
            [260, "d"],
            [190, "d"],
            [120, "m"],
        ]
            .map(([w, c], i) =>
                shape(
                    c,
                    `M${300 - w / 2} ${82 + i * 60}h${w}l-${i === 3 ? 20 : 35} 52h-${w - (i === 3 ? 40 : 70)}z`,
                ),
            )
            .join(""),
    "sankey-chart": () =>
        panel(430, 280) +
        rect("a", 110, 90, 22, 100, 4) +
        rect("d", 110, 206, 22, 100, 4) +
        rect("d", 468, 90, 22, 60, 4) +
        rect("a", 468, 166, 22, 70, 4) +
        rect("m", 468, 252, 22, 54, 4) +
        fade(
            path("ak", "M132 130C300 130 300 200 468 200", 40) +
                path("k", "M132 256C300 256 300 120 468 120", 34) +
                path("o", "M132 280C300 280 300 280 468 280", 30),
            0.45,
        ),
    "heatmap-chart": () =>
        panel(380, 280) +
        Array.from({ length: 35 }, (_, i) =>
            fade(
                rect(
                    ["a", "d", "m", "t"][(i * 7 + Math.floor(i / 7) * 3) % 4],
                    128 + (i % 7) * 50,
                    82 + Math.floor(i / 7) * 48,
                    44,
                    42,
                    6,
                ),
                [1, 0.8, 1, 1][(i * 5) % 4],
            ),
        ).join(""),
    "heatmap-chart-with-year-of-days": () =>
        panel(500, 200) +
        Array.from({ length: 26 * 7 }, (_, i) =>
            rect(
                ["t", "m", "t", "a", "t", "d", "m"][(i * 11 + Math.floor(i / 7) * 5) % 7],
                70 + Math.floor(i / 7) * 17.8,
                132 + (i % 7) * 19,
                14,
                15,
                3,
            ),
        ).join(""),
    "choropleth-chart": () =>
        panel(430, 290) +
        shape("m", "M130 130l70-40l60 30l-10 70l-80 20z") +
        shape("a", "M260 120l90-30l70 50l-60 60l-110-10z") +
        shape("d", "M170 210l80-20l40 70l-70 40l-70-30z") +
        shape("t", "M290 200l70 0l60-60l40 90l-80 80l-90-40z") +
        path("o", "M130 130l70-40l60 30l-10 70l-80 20zM260 120l90-30l70 50l-60 60l-110-10z", 3),
    sparkline: () =>
        ln(120, 195, 110, "d", 12) +
        path("ak", "M260 214l30-16l28 10l34-34l30 14l40-30", 6) +
        dot("a", 422, 158, 8) +
        ln(446, 195, 40),
    pictogram: () =>
        panel(400, 220) +
        Array.from({ length: 10 }, (_, i) =>
            D.user(140 + (i % 5) * 80, 150 + Math.floor(i / 5) * 90, 22, i < 7 ? "a" : "m"),
        ).join(""),
    figure: () =>
        card(150, 60, 300, 280, 12) +
        D.picture(166, 76, 268, 190) +
        ln(166, 286, 220) +
        ln(166, 308, 150),
    caption: () =>
        fade(D.picture(166, 60, 268, 190), 0.7) +
        rect("af", 150, 268, 300, 70, 8) +
        ln(170, 288, 220, "d") +
        ln(170, 310, 150),
    "feature-photo": () =>
        card(90, 50, 420, 300, 12) +
        D.picture(90, 50, 420, 220) +
        ln(110, 290, 240, "d", 12) +
        ln(110, 318, 120) +
        ln(400, 318, 90, "a", 8),
    "graphic-block": () =>
        card(90, 50, 420, 300, 12) +
        ln(110, 74, 200, "d", 14) +
        ln(110, 100, 300) +
        rect("t", 110, 126, 380, 150, 8) +
        path("ak", "M130 250l60-50l50 20l70-70l60 30l90-60", 6) +
        ln(110, 296, 260) +
        ln(110, 318, 160, "m", 7),
    "video-player": () =>
        card(100, 60, 400, 280, 14) +
        rect("d", 100, 60, 400, 220, 14) +
        rect("d", 100, 250, 400, 30, 0) +
        dot("a", 300, 166, 38) +
        D.play(303, 166, 16) +
        D.play(128, 310, 9, "d") +
        rect("t", 154, 305, 300, 10, 5) +
        rect("a", 154, 305, 120, 10, 5) +
        dot("a", 274, 310, 9),
    picture: () =>
        card(110, 110, 250, 180, 10) +
        D.picture(122, 122, 226, 156) +
        card(380, 150, 110, 140, 10) +
        D.picture(390, 160, 90, 120) +
        path("ak", "M366 300h10M494 300h-10", 4),
    image: () => card(150, 80, 300, 240, 12) + D.picture(164, 94, 272, 212),
    "avatar-image": () =>
        dot("s", 300, 200, 96) +
        '<clipPath id="av"><circle cx="300" cy="200" r="86"/></clipPath><g clip-path="url(#av)">' +
        rect("t", 200, 100, 200, 200, 0) +
        D.user(300, 222, 62, "m") +
        "</g>" +
        ring("ak", 300, 200, 96, 6),
    "barcode-image": () =>
        panel(360, 200) +
        [6, 3, 9, 4, 12, 3, 6, 9, 3, 12, 4, 6, 3, 9, 6, 4, 12, 3, 6].reduce(
            (acc, w, i) => {
                const x = acc.x;
                acc.x += w + 6;
                acc.s += rect(i % 5 === 2 ? "a" : "d", x, 126, w, 120, 1);
                return acc;
            },
            { x: 152, s: "" },
        ).s +
        ln(210, 262, 180),
    "qr-code-image": () =>
        panel(260, 260) +
        Array.from({ length: 81 }, (_, i) =>
            (i * 7 + Math.floor(i / 9) * 13) % 5 < 2
                ? rect("d", 201 + (i % 9) * 22, 101 + Math.floor(i / 9) * 22, 20, 20, 3)
                : "",
        ).join("") +
        [
            [201, 101],
            [355, 101],
            [201, 255],
        ]
            .map(
                ([x, y]) =>
                    rect("s", x - 2, y - 2, 68, 68, 0) +
                    rect("a", x, y, 64, 64, 8) +
                    rect("s", x + 12, y + 12, 40, 40, 5) +
                    rect("a", x + 22, y + 22, 20, 20, 3),
            )
            .join(""),
};
