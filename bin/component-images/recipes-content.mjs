// Recipes: text, content, layout, device mockups, values and clinical views.
import * as D from "./draw.mjs";
import { button, panel } from "./kit.mjs";
const {
    rect,
    card,
    ln,
    dot,
    path,
    shape,
    ring,
    check,
    cross,
    plus,
    chev,
    arrow,
    fade,
    star,
    face,
} = D;

const para = (x, y, w, n = 3, c = "m") =>
    Array.from({ length: n }, (_, i) =>
        ln(x, y + i * 26, i === n - 1 ? w * 0.6 : w - (i % 2) * 24, c),
    ).join("");
const digits = (count, x0, y, w = 14, gap = 22, c = "d", h = 20) =>
    Array.from({ length: count }, (_, i) => rect(c, x0 + i * gap, y, w, h, 3)).join("");
// The holy-grail page: header, two asides, main, footer.
const G = {
    top: [70, 50, 460, 50],
    left: [70, 110, 100, 180],
    main: [180, 110, 240, 180],
    right: [430, 110, 100, 180],
    bottom: [70, 300, 460, 50],
};
const grail = (on) =>
    Object.entries(G)
        .map(([k, [x, y, w, h]]) =>
            k === on
                ? rect("a", x, y, w, h, 8)
                : fade(rect(on ? "m" : k === "main" ? "s" : "m", x, y, w, h, 8), on ? 0.7 : 1),
        )
        .join("");
const screen = (x, y, w, h) =>
    rect("s", x, y, w, h, 4) +
    ln(x + 14, y + 16, w * 0.4, "d", 8) +
    ln(x + 14, y + 36, w * 0.7, "m", 7) +
    ln(x + 14, y + 52, w * 0.55, "m", 7) +
    rect("a", x + 14, y + h - 34, Math.min(70, w * 0.4), 20, 5);
const convert = (on) => {
    const parts = {
        from: [70, 140, 200, 120],
        "from-value": [86, 186, 100, 56],
        "from-unit": [194, 186, 62, 56],
        into: [330, 140, 200, 120],
        "into-value": [346, 186, 100, 56],
        "into-unit": [454, 186, 62, 56],
    };
    const base =
        card(70, 140, 200, 120, 12) +
        card(330, 140, 200, 120, 12) +
        ln(86, 160, 70, "d", 8) +
        ln(346, 160, 70, "d", 8) +
        rect("f", 86, 186, 100, 56, 8) +
        rect("t", 194, 186, 62, 56, 8) +
        rect("f", 346, 186, 100, 56, 8) +
        rect("t", 454, 186, 62, 56, 8) +
        digits(3, 100, 204) +
        digits(3, 360, 204) +
        ln(206, 209, 38, "d") +
        ln(466, 209, 38, "d") +
        arrow(300, 200, "r", 12, "ak", 6);
    if (!on) return base;
    const [x, y, w, h] = parts[on];
    return fade(base, 0.6) + rect("ak", x - 5, y - 5, w + 10, h + 10, 12, ' stroke-width="5"');
};
const view = (inner) => rect("t", 130, 150, 340, 100, 14) + inner;
const rag = (cls, at) =>
    cls
        .map((c, i) =>
            fade(
                dot(c, 300 + (i - (cls.length - 1) / 2) * 70, 200, i === at ? 30 : 20),
                i === at ? 1 : 0.3,
            ),
        )
        .join("") + ring("k", 300 + (at - (cls.length - 1) / 2) * 70, 200, 40, 4);

export default {
    "body-text": () => para(120, 130, 360, 6),
    headline: () => ln(110, 150, 380, "d", 30) + ln(110, 200, 260, "d", 30),
    "hero-headline": () =>
        ln(80, 110, 440, "d", 44) + ln(80, 176, 320, "a", 44) + ln(80, 252, 300, "m", 14),
    "section-heading": () =>
        ln(110, 130, 80, "a", 10) +
        ln(110, 156, 300, "d", 26) +
        path("o", "M110 204h380", 4) +
        fade(para(110, 232, 380, 3), 0.7),
    blockquote: () =>
        rect("a", 130, 110, 12, 180, 6) +
        shape(
            "m",
            "M176 120h34v34q0 24-30 30v-16q12-4 12-14h-16zM226 120h34v34q0 24-30 30v-16q12-4 12-14h-16z",
        ) +
        para(176, 206, 280, 2, "d") +
        ln(176, 272, 120, "m", 8),
    citation: () =>
        para(120, 130, 360, 2) +
        ln(120, 200, 20, "d", 4) +
        ln(152, 194, 190, "a", 12) +
        ln(352, 194, 80),
    footnote: () =>
        para(110, 110, 340, 2) +
        rect("a", 368, 128, 22, 22, 5) +
        path("o", "M110 230h160", 3) +
        rect("a", 110, 252, 22, 22, 5) +
        ln(144, 257, 280) +
        ln(144, 283, 200),
    "end-notes": () =>
        fade(para(110, 60, 380, 2), 0.6) +
        path("o", "M110 130h380", 3) +
        ln(110, 152, 120, "d", 14) +
        [0, 1, 2]
            .map(
                (i) =>
                    rect("a", 110, 194 + i * 48, 22, 22, 5) +
                    ln(146, 199 + i * 48, 300 - i * 50) +
                    arrow(470, 205 + i * 48, "u", 6, "k", 3),
            )
            .join(""),
    byline: () =>
        D.user(170, 200, 26, "m") +
        ln(216, 178, 180, "d", 14) +
        ln(216, 210, 110) +
        dot("m", 338, 215, 3) +
        ln(350, 210, 90),
    code: () =>
        ln(110, 195, 110) +
        rect("t", 234, 172, 150, 56, 8) +
        rect("o", 234, 172, 150, 56, 8, ' stroke-width="3"') +
        chev(262, 200, "l", 7, "ak", 5) +
        ln(280, 195, 58, "d") +
        chev(356, 200, "r", 7, "ak", 5) +
        ln(398, 195, 90),
    "code-block": () =>
        rect("d", 100, 80, 400, 240, 12, ' filter="url(#sh)"') +
        [0, 1, 2].map((i) => dot(["c1", "c2", "c3"][i], 126 + i * 22, 106, 7)).join("") +
        [
            [0, 120, "a"],
            [24, 200, "w"],
            [24, 150, "m"],
            [48, 110, "a"],
            [24, 90, "w"],
            [0, 60, "m"],
        ]
            .map(([indent, w, c], i) => ln(126 + indent, 140 + i * 28, w, c))
            .join(""),
    kbd: () =>
        rect("m", 232, 152, 136, 108, 16) +
        rect("s", 232, 144, 136, 104, 16) +
        rect("o", 232, 144, 136, 104, 16, ' stroke-width="3"') +
        ln(270, 188, 60, "d", 16),
    "kbd-shortcut": () =>
        [0, 1]
            .map(
                (i) =>
                    rect("m", 150 + i * 190, 162, 110, 88, 14) +
                    rect("s", 150 + i * 190, 156, 110, 84, 14) +
                    rect("o", 150 + i * 190, 156, 110, 84, 14, ' stroke-width="3"') +
                    ln(178 + i * 190, 192, 54, "d", 14),
            )
            .join("") + plus(300, 198, 12, "ak", 6),
    mark: () =>
        ln(100, 160, 120) +
        rect("c6", 230, 146, 170, 40, 4) +
        ln(244, 160, 142, "d", 12) +
        ln(410, 160, 90) +
        ln(100, 214, 340) +
        ln(100, 248, 220),
    "clamp-text": () =>
        para(120, 130, 360, 2, "d") +
        ln(120, 182, 250, "d") +
        D.dots(396, 187, "a", 14, 5) +
        fade(para(120, 222, 360, 2), 0.25),
    "middle-truncation": () =>
        rect("f", 110, 166, 380, 68, 10) +
        ln(134, 195, 110, "d") +
        D.dots(300, 200, "a", 16, 5.5) +
        ln(356, 195, 110, "d"),
    character: () =>
        rect("f", 240, 130, 120, 140, 14) + path("k", "M270 240l30-80l30 80M281 212h38", 9),
    "character-counter": () =>
        rect("f", 130, 120, 340, 110, 10) +
        para(150, 144, 300, 2) +
        digits(2, 384, 250, 14, 20, "a") +
        path("k", "M430 274l10-28", 4) +
        digits(3, 444, 250, 14, 20, "d"),
    emoji: () =>
        dot("c6", 300, 200, 76) +
        dot("d", 274, 180, 9) +
        dot("d", 326, 180, 9) +
        path("k", "M262 218q38 40 76 0", 9),
    icon: () => rect("t", 220, 120, 160, 160, 24) + star(300, 200, 54, "a"),
    avatar: () => dot("a", 300, 200, 80) + D.user(300, 214, 44, "w"),
    "avatar-text": () =>
        dot("d", 300, 200, 80) + ln(262, 188, 30, "w", 24) + ln(308, 188, 30, "w", 24),
    "avatar-group": () =>
        [0, 1, 2, 3]
            .map(
                (i) =>
                    dot("bg", 180 + i * 72, 200, 56) +
                    dot(["d", "a", "m", "t"][i], 180 + i * 72, 200, 50) +
                    (i < 3 ? D.user(180 + i * 72, 208, 26, "w") : plus(396, 200, 12, "k", 5)),
            )
            .join(""),
    separator: () => para(120, 110, 360, 2) + path("ak", "M90 200h420", 6) + para(120, 240, 360, 2),
    "screen-reader-span": () =>
        ln(120, 195, 130, "d", 12) +
        rect("g", 266, 170, 200, 60, 10) +
        shape("d", "M290 190h12l14-12v44l-14-12h-12z") +
        path("ak", "M330 186q12 14 0 28M344 176q22 24 0 48", 5) +
        ln(380, 195, 66),
    watermark: () =>
        card(130, 60, 340, 280, 10) +
        para(160, 100, 280, 7) +
        '<g opacity=".3" transform="rotate(-28 300 200)">' +
        rect("a", 150, 176, 300, 48, 10) +
        "</g>",
    visible: () =>
        rect("g", 90, 60, 420, 280, 14) +
        fade(rect("m", 130, 20, 340, 70, 10), 0.5) +
        card(130, 130, 340, 120, 12) +
        D.eye(300, 190, 30, "ak", 7) +
        fade(rect("m", 130, 290, 340, 80, 10), 0.5),
    editable: () =>
        ln(130, 194, 200, "d", 14) +
        D.caret(338, 200, 34) +
        path("ak", "M130 226h214", 4) +
        path("k", "M430 220l34-34l12 12l-34 34h-12z", 5),
    diff: () =>
        card(90, 80, 420, 240, 12) +
        [
            ["m", 0],
            ["c1", 1],
            ["c3", 2],
            ["m", 3],
            ["c3", 4],
        ]
            .map(
                ([c, i]) =>
                    (c === "m" ? "" : fade(rect(c, 90, 106 + i * 40, 420, 36, 0), 0.2)) +
                    (c === "c1"
                        ? path("k", `M112 ${124 + i * 40}h14`, 4)
                        : c === "c3"
                          ? plus(119, 124 + i * 40, 7, "k", 4)
                          : "") +
                    ln(146, 119 + i * 40, 260 - i * 26, c === "m" ? "m" : "d"),
            )
            .join(""),
    statistic: () =>
        panel(300, 200) +
        ln(180, 130, 110) +
        digits(4, 180, 164, 34, 46, "d", 56) +
        arrow(196, 254, "u", 8, "ak", 4).replace(
            'class="ak"',
            'class="ak" style="stroke:#16a34a"',
        ) +
        ln(216, 249, 90, "c3"),
    timer: () =>
        view(
            D.clock(186, 200, 26, "ak", 6) +
                digits(2, 236, 180, 28, 36, "d", 40) +
                dot("d", 316, 190, 5) +
                dot("d", 316, 212, 5) +
                digits(2, 332, 180, 28, 36, "d", 40),
        ),
    "date-time-view": () =>
        view(
            D.calendar(180, 202, 20, "k", 5) +
                ln(220, 186, 150, "d", 14) +
                D.clock(232, 222, 9, "k", 3) +
                ln(250, 217, 90),
        ),
    "review-date": () =>
        path("o", "M110 150h380", 3) +
        D.calendar(140, 204, 16, "ak", 5) +
        ln(176, 186, 130) +
        ln(316, 186, 110, "d") +
        ln(176, 214, 110) +
        ln(296, 214, 110, "d"),
    "duration-view": () =>
        view(
            path("k", "M170 176h36l-18 24l18 24h-36l18-24z", 5) +
                digits(1, 236, 184, 22, 30, "d", 32) +
                ln(262, 204, 30, "m", 8) +
                digits(2, 310, 184, 22, 28, "d", 32) +
                ln(368, 204, 30, "m", 8),
        ),
    "age-view": () =>
        view(
            D.user(184, 200, 24, "m") +
                digits(2, 232, 180, 30, 38, "d", 40) +
                ln(312, 206, 70, "m", 12),
        ),
    "postal-code-view": () =>
        view(
            D.pin(180, 200, 20, "a") +
                digits(3, 220, 186, 22, 28, "d", 28) +
                digits(3, 318, 186, 22, 28, "d", 28),
        ),
    "iban-view": () =>
        view(
            rect("a", 152, 184, 46, 32, 6) +
                [0, 1, 2].map((i) => digits(4, 212 + i * 82, 188, 14, 18, "d", 24)).join(""),
        ),
    "measurement-instance-view": () =>
        view(
            digits(3, 170, 180, 30, 38, "d", 40) +
                ln(296, 200, 70, "a", 16) +
                path("o", "M388 178v44", 3) +
                ln(402, 196, 44),
        ),
    "measurement-system-view": () =>
        view(
            path(
                "k",
                "M160 226h280M160 226v-34M216 226v-18M272 226v-34M328 226v-18M384 226v-34M440 226v-18",
                5,
            ) + ln(160, 168, 120, "a", 12),
        ),
    "measurement-unit-view": () =>
        view(rect("a", 220, 174, 160, 52, 26) + ln(252, 193, 96, "w", 14)),
    "five-face-rating-view": () =>
        view(
            [0, 1, 2, 3, 4]
                .map((i) =>
                    fade(
                        face(172 + i * 64, 200, 22, -1 + i * 0.5, i === 3 ? "ak" : "k", 4),
                        i === 3 ? 1 : 0.4,
                    ),
                )
                .join(""),
        ),
    "five-star-rating-view": () =>
        view([0, 1, 2, 3, 4].map((i) => star(172 + i * 64, 200, 24, i < 3 ? "a" : "m")).join("")) +
        ln(260, 270, 80, "d"),
    "net-promoter-score-view": () =>
        view(
            Array.from({ length: 11 }, (_, i) =>
                rect(i < 7 ? "c1" : i < 9 ? "c2" : "c3", 150 + i * 27.5, 206, 24, 10, 3),
            ).join("") +
                digits(1, 370, 166, 26, 0, "d", 30) +
                path("k", "M383 200v8", 4),
        ),
    "red-amber-green-view": () => rag(["c1", "c2", "c3"], 2),
    "red-orange-yellow-green-blue-view": () => rag(["c1", "c5", "c6", "c3", "c4"], 1),
    "theme-view": () =>
        view(
            dot("a", 190, 200, 28) +
                shape("d", "M190 172a28 28 0 0 1 0 56z") +
                ln(240, 186, 140, "d", 14) +
                ln(240, 214, 90),
        ),
    "observation-view": () =>
        view(
            path("ak", "M152 200h20l8-22l14 44l10-22h18", 5) +
                digits(3, 250, 182, 26, 32, "d", 36) +
                ln(352, 206, 50, "m", 10) +
                arrow(432, 198, "u", 9, "k", 4),
        ),
    "medication-view": () =>
        view(
            rect("m", 150, 180, 60, 40, 20) +
                rect("a", 150, 180, 30, 40, 20) +
                ln(232, 180, 150, "d", 14) +
                ln(232, 210, 60) +
                rect("t", 304, 204, 70, 22, 11) +
                rect("o", 304, 204, 70, 22, 11, ' stroke-width="2"'),
        ),
    "early-warning-score-view": () =>
        view(
            rect("c2", 156, 168, 64, 64, 12) +
                digits(1, 176, 182, 24, 0, "w", 36) +
                ln(240, 180, 150, "d", 14) +
                [0, 1, 2, 3]
                    .map((i) => rect(["c3", "c3", "c2", "m"][i], 240 + i * 40, 210, 34, 10, 3))
                    .join(""),
        ),
    "record-provenance-view": () =>
        view(
            D.doc(176, 200, 22, "f") +
                ln(214, 180, 130, "d", 12) +
                D.user(222, 214, 9, "m") +
                ln(240, 209, 80) +
                D.clock(344, 214, 8, "k", 3) +
                ln(360, 209, 70),
        ),
    ...Object.fromEntries(
        [
            ["convert-div", ""],
            ["convert-from-div", "from"],
            ["convert-from-value-div", "from-value"],
            ["convert-from-unit-div", "from-unit"],
            ["convert-into-div", "into"],
            ["convert-into-value-div", "into-value"],
            ["convert-into-unit-div", "into-unit"],
        ].map(([slug, on]) => [slug, () => convert(on)]),
    ),

    card: () =>
        card(170, 70, 260, 260, 14) +
        D.picture(170, 70, 260, 120) +
        ln(194, 212, 150, "d", 14) +
        para(194, 244, 210, 2) +
        ln(194, 300, 80, "a"),
    "feature-card": () =>
        card(80, 90, 440, 220, 14) +
        D.picture(80, 90, 200, 220) +
        ln(306, 122, 60, "a", 8) +
        ln(306, 148, 180, "d", 16) +
        para(306, 186, 190, 3) +
        button(306, 262, 110, 34),
    "product-card": () =>
        card(180, 50, 240, 300, 14) +
        D.picture(196, 66, 208, 140) +
        ln(196, 224, 150, "d", 12) +
        [0, 1, 2, 3].map((i) => star(204 + i * 20, 256, 8, i < 3 ? "a" : "m")).join("") +
        digits(3, 196, 286, 16, 20, "d", 26) +
        button(328, 284, 76, 40) +
        plus(366, 304, 8, "wk", 4),
    tile: () =>
        card(200, 100, 200, 200, 16) +
        rect("t", 224, 124, 60, 60, 12) +
        D.star(254, 154, 18, "a") +
        ln(224, 210, 130, "d", 14) +
        ln(224, 242, 150) +
        ln(224, 264, 100),
    "tile-map": () =>
        Array.from({ length: 24 }, (_, i) => {
            const col = i % 6,
                row = Math.floor(i / 6);
            return [0, 5, 18, 23, 4].includes(i)
                ? ""
                : rect(
                      ["m", "a", "d", "t", "m", "d", "a"][(i * 5) % 7],
                      132 + col * 58,
                      88 + row * 58,
                      50,
                      50,
                      8,
                  );
        }).join(""),
    panel: () =>
        card(110, 90, 380, 220, 12) +
        rect("t", 110, 90, 380, 54, 12) +
        rect("t", 110, 124, 380, 20, 0) +
        ln(134, 112, 160, "d", 12) +
        para(134, 172, 320, 4),
    "summary-box": () =>
        rect("f", 110, 90, 380, 220, 4, ' style="stroke-width:6"') +
        rect("a", 110, 90, 380, 8, 0) +
        ln(138, 126, 160, "d", 14) +
        [0, 1, 2]
            .map((i) => dot("d", 144, 180 + i * 36, 4) + ln(160, 175 + i * 36, 260 - i * 40, "a"))
            .join(""),
    "related-content": () =>
        fade(para(70, 90, 280, 7), 0.6) +
        card(380, 80, 170, 240, 10) +
        rect("a", 380, 80, 170, 6, 3) +
        ln(398, 108, 100, "d", 12) +
        [0, 1, 2, 3].map((i) => ln(398, 146 + i * 40, 120 - (i % 2) * 20, "a")).join(""),
    sidebar: () =>
        card(60, 50, 480, 300, 14) +
        rect("t", 60, 50, 170, 300, 14) +
        rect("t", 200, 50, 30, 300, 0) +
        ln(84, 80, 100, "d", 12) +
        [0, 1, 2, 3]
            .map(
                (i) =>
                    (i === 1 ? rect("a", 76, 148, 138, 36, 8) : "") +
                    ln(92, 124 + i * 38, 90 - i * 6, i === 1 ? "w" : "m"),
            )
            .join("") +
        para(260, 84, 240, 5),
    header: () =>
        rect("s", 40, 60, 520, 76, 0, ' filter="url(#sh)"') +
        rect("a", 64, 80, 36, 36, 8) +
        ln(112, 93, 90, "d", 12) +
        [0, 1, 2].map((i) => ln(270 + i * 80, 93, 56)).join("") +
        button(486, 80, 52, 36) +
        fade(para(64, 180, 420, 5), 0.6),
    footer: () =>
        fade(para(64, 50, 420, 4), 0.6) +
        rect("d", 40, 190, 520, 170, 0) +
        [0, 1, 2]
            .map(
                (c) =>
                    ln(70 + c * 160, 220, 80, "w") +
                    [0, 1, 2]
                        .map((i) => ln(70 + c * 160, 250 + i * 24, 110 - i * 14, "m", 7))
                        .join(""),
            )
            .join("") +
        path("o", "M70 328h460", 2) +
        ln(70, 338, 160, "m", 6),
    hero: () =>
        rect("a", 40, 50, 520, 300, 16, ' filter="url(#sh)"') +
        ln(80, 110, 300, "w", 28) +
        ln(80, 156, 220, "w", 28) +
        ln(80, 212, 260, "w") +
        ln(80, 236, 200, "w") +
        rect("w", 80, 280, 140, 46, 10) +
        fade(D.picture(400, 110, 130, 180, "w"), 0.35),
    "government-identifier": () =>
        fade(para(70, 50, 400, 3), 0.6) +
        rect("d", 40, 170, 520, 180, 0) +
        rect("w", 70, 200, 56, 56, 28) +
        star(98, 228, 18, "d") +
        ln(146, 208, 180, "w", 12) +
        ln(146, 236, 240, "m") +
        path("o", "M70 282h460", 2) +
        [0, 1, 2, 3].map((i) => ln(70 + i * 118, 304, 90, "w", 7)).join(""),
    "article-layout": () =>
        card(120, 40, 360, 320, 10) +
        ln(150, 70, 240, "d", 20) +
        D.user(162, 118, 10, "m") +
        ln(182, 113, 110) +
        D.picture(150, 146, 300, 90) +
        para(150, 256, 300, 3),
    "content-block": () =>
        rect("g", 60, 60, 480, 280, 12) +
        rect("s", 160, 86, 280, 228, 8) +
        para(184, 116, 232, 6) +
        arrow(110, 200, "l", 12, "ak", 5) +
        arrow(490, 200, "r", 12, "ak", 5),
    container: () =>
        rect("g", 50, 70, 500, 260, 12) +
        rect("a", 130, 100, 340, 200, 10, ' opacity=".18"') +
        rect("ak", 130, 100, 340, 200, 10, ' stroke-width="4"') +
        para(160, 140, 280, 4),
    "container-with-fixed-width": () =>
        rect("g", 30, 80, 540, 240, 12) +
        rect("s", 170, 110, 260, 180, 10) +
        path("ak", "M170 320v-12M430 320v-12M170 314h260", 4) +
        lock2(300, 200),
    "container-with-fluid-width": () =>
        rect("g", 30, 80, 540, 240, 12) +
        rect("s", 60, 110, 480, 180, 10) +
        arrow(110, 200, "l", 14, "ak", 6) +
        arrow(490, 200, "r", 14, "ak", 6) +
        ln(210, 195, 180),
    "aspect-ratio-container": () =>
        rect("f", 120, 100, 360, 202, 10) +
        path("o", "M120 100l360 202M480 100l-360 202", 3) +
        rect("s", 240, 170, 120, 62, 8) +
        digits(2, 258, 190, 14, 20, "a") +
        dot("d", 304, 196, 3) +
        dot("d", 304, 208, 3) +
        digits(1, 316, 190, 14, 0, "a"),
    "padding-reset": () =>
        rect("g", 100, 80, 400, 240, 12) +
        rect("a", 100, 80, 400, 240, 12, ' opacity=".12"') +
        rect("s", 100, 140, 400, 120, 0) +
        D.picture(100, 140, 400, 120, "t") +
        arrow(130, 110, "u", 9, "ak", 4) +
        arrow(130, 290, "d", 9, "ak", 4),
    "flex-stack": () =>
        [0, 1, 2]
            .map(
                (i) =>
                    card(170, 80 + i * 84, 260, 68, 10) +
                    ln(194, 109 + i * 84, 160 - i * 30, i === 0 ? "d" : "m"),
            )
            .join("") + path("ak", "M130 90v220M122 300l8 12l8-12", 4),
    grid: () =>
        Array.from({ length: 6 }, (_, i) =>
            card(96 + (i % 3) * 140, 90 + Math.floor(i / 3) * 116, 128, 104, 10),
        ).join("") + rect("a", 96, 90, 128, 104, 10, ' opacity=".9"'),
    masonry: () =>
        [
            [96, 70, 120],
            [96, 204, 130],
            [236, 70, 170],
            [236, 254, 80],
            [376, 70, 90],
            [376, 174, 160],
        ]
            .map(([x, y, h], i) =>
                rect(i === 2 ? "a" : "s", x, y, 128, h, 10, ' filter="url(#sh)"'),
            )
            .join(""),
    "grail-layout": () => grail(""),
    "grail-layout-top-header": () => grail("top"),
    "grail-layout-left-aside": () => grail("left"),
    "grail-layout-center-main": () => grail("main"),
    "grail-layout-right-aside": () => grail("right"),
    "grail-layout-bottom-footer": () => grail("bottom"),
    "split-view": () =>
        card(70, 70, 460, 260, 12) +
        path("o", "M240 70v260", 4) +
        [0, 1, 2, 3]
            .map(
                (i) =>
                    (i === 1 ? rect("t", 78, 134, 154, 48, 6) : "") +
                    ln(96, 100 + i * 54, 110, i === 1 ? "d" : "m"),
            )
            .join("") +
        ln(268, 100, 180, "d", 14) +
        para(268, 140, 230, 5),
    splitter: () =>
        card(60, 80, 220, 240, 12) +
        card(320, 80, 220, 240, 12) +
        rect("a", 292, 140, 16, 120, 8) +
        D.grip(300, 200, "w") +
        arrow(262, 200, "l", 8, "ak", 4) +
        arrow(338, 200, "r", 8, "ak", 4),
    resizable: () =>
        card(120, 80, 300, 200, 12) +
        para(144, 110, 240, 3) +
        rect("ak", 120, 80, 340, 240, 12, ' stroke-width="4" stroke-dasharray="10 8"') +
        rect("a", 446, 306, 28, 28, 6) +
        path("wk", "M454 326l12-12M462 326l4-4", 3),
    affix: () =>
        fade(para(90, 150, 420, 7), 0.6) +
        rect("s", 60, 50, 480, 64, 10, ' filter="url(#sh)"') +
        D.pin(96, 82, 13, "a") +
        ln(124, 77, 200, "d") +
        button(430, 64, 90, 36),
    "scroll-area": () =>
        card(130, 70, 340, 260, 12) +
        para(156, 100, 260, 8) +
        rect("t", 446, 82, 12, 236, 6) +
        rect("a", 446, 110, 12, 90, 6),
    "scroll-bar": () =>
        rect("t", 280, 60, 40, 280, 20) +
        rect("a", 286, 120, 28, 120, 14) +
        chev(300, 82, "u", 6, "k", 4) +
        chev(300, 320, "d", 6, "k", 4),
    "horizontal-scroller": () =>
        rect("g", 90, 100, 420, 200, 12) +
        '<clipPath id="hs"><rect x="92" y="102" width="416" height="196" rx="10"/></clipPath><g clip-path="url(#hs)">' +
        [0, 1, 2, 3].map((i) => card(110 + i * 150, 126, 134, 120, 10)).join("") +
        "</g>" +
        rect("t", 110, 268, 380, 12, 6) +
        rect("a", 110, 268, 180, 12, 6),
    scroller: () =>
        card(70, 60, 460, 280, 12) +
        rect("t", 90, 80, 250, 240, 8) +
        path("ak", "M110 280l50-60l40 30l60-90l50 40", 6) +
        [0, 1, 2]
            .map((i) =>
                fade(
                    card(360, 80 + i * 84, 150, 70, 8) +
                        ln(374, 100 + i * 84, 100, i === 1 ? "d" : "m") +
                        ln(374, 122 + i * 84, 70),
                    i === 1 ? 1 : 0.5,
                ),
            )
            .join(""),
    "scroller-base": () =>
        card(70, 60, 460, 280, 12) +
        rect("a", 90, 80, 250, 240, 8, ' opacity=".9"') +
        path("wk", "M110 280l50-60l40 30l60-90l50 40", 6) +
        fade([0, 1, 2].map((i) => card(360, 80 + i * 84, 150, 70, 8)).join(""), 0.4),
    "scroller-video": () =>
        card(70, 60, 460, 280, 12) +
        rect("d", 90, 80, 250, 240, 8) +
        dot("a", 215, 200, 30) +
        D.play(218, 200, 13) +
        rect("m", 90, 308, 250, 12, 0) +
        rect("a", 90, 308, 110, 12, 0) +
        [0, 1, 2]
            .map((i) =>
                fade(
                    card(360, 80 + i * 84, 150, 70, 8) +
                        ln(374, 100 + i * 84, 100, i === 1 ? "d" : "m"),
                    i === 1 ? 1 : 0.5,
                ),
            )
            .join(""),
    carousel: () =>
        fade(card(60, 110, 120, 180, 10) + card(420, 110, 120, 180, 10), 0.6) +
        card(170, 80, 260, 220, 12) +
        D.picture(184, 94, 232, 150) +
        ln(184, 262, 150, "d") +
        dot("s", 170, 190, 20) +
        chev(168, 190, "l", 6, "ak", 5) +
        dot("s", 430, 190, 20) +
        chev(432, 190, "r", 6, "ak", 5) +
        [0, 1, 2].map((i) => dot(i === 1 ? "a" : "m", 280 + i * 20, 330, 6)).join(""),
    "photo-pack": () =>
        [
            [110, 80, 190, 130],
            [310, 80, 180, 130],
            [110, 220, 120, 100],
            [240, 220, 250, 100],
        ]
            .map(([x, y, w, h]) => D.picture(x, y, w, h, "s"))
            .join(""),
    "image-cropper": () =>
        D.picture(110, 70, 380, 260, "s") +
        '<rect class="d" x="110" y="70" width="380" height="260" opacity=".4"/>' +
        D.picture(190, 120, 220, 160, "s") +
        rect("ak", 190, 120, 220, 160, 0, ' stroke-width="4"') +
        path("wk", "M263 120v160M337 120v160M190 173h220M190 227h220", 1.5) +
        [
            [190, 120],
            [410, 120],
            [190, 280],
            [410, 280],
        ]
            .map(([x, y]) => rect("a", x - 8, y - 8, 16, 16, 3))
            .join(""),
    framer: () =>
        rect("d", 90, 60, 420, 280, 14) +
        rect("s", 110, 96, 380, 224, 6) +
        dots3(120, 78) +
        rect("t", 200, 70, 200, 16, 8) +
        para(134, 124, 300, 3) +
        rect("g", 134, 214, 332, 84, 8),
    "theme-provider": () =>
        rect("g", 70, 60, 460, 280, 14) +
        [0, 1, 2].map((i) => dot(["a", "d", "c3"][i], 110 + i * 34, 96, 12)).join("") +
        card(110, 130, 180, 180, 12) +
        ln(130, 156, 100, "d") +
        button(130, 186, 100, 36) +
        rect("d", 310, 130, 180, 180, 12, ' filter="url(#sh)"') +
        ln(330, 156, 100, "w") +
        rect("c3", 330, 186, 100, 36, 8),
    "file-manager": () =>
        card(60, 60, 480, 280, 12) +
        rect("t", 60, 60, 480, 48, 12) +
        ln(84, 79, 150, "d") +
        D.search(506, 84, 8, "k", 4) +
        path("o", "M190 108v232", 3) +
        [0, 1, 2]
            .map((i) => D.folder(90, 140 + i * 40, 10, i ? "m" : "a") + ln(108, 135 + i * 40, 60))
            .join("") +
        Array.from(
            { length: 6 },
            (_, i) =>
                (i < 2
                    ? D.folder(240 + (i % 3) * 100, 160 + Math.floor(i / 3) * 100, 24, "d")
                    : D.doc(
                          240 + (i % 3) * 100,
                          160 + Math.floor(i / 3) * 100,
                          22,
                          i === 4 ? "af" : "f",
                      )) + ln(216 + (i % 3) * 100, 196 + Math.floor(i / 3) * 100, 48, "m", 7),
        ).join(""),
    "description-list": () =>
        panel(400, 240) +
        [0, 1, 2]
            .map((i) => ln(130, 114 + i * 68, 100, "d", 12) + ln(130, 140 + i * 68, 280 - i * 40))
            .join(""),
    "description-list-item": () =>
        fade(
            panel(400, 240) +
                [0, 2]
                    .map(
                        (i) =>
                            ln(130, 114 + i * 68, 100, "d", 12) +
                            ln(130, 140 + i * 68, 280 - i * 40),
                    )
                    .join(""),
            0.5,
        ) +
        rect("af", 116, 168, 368, 62, 10) +
        ln(130, 182, 100, "d", 12) +
        ln(130, 208, 240),
    "summary-list": () =>
        panel(440, 240) +
        [0, 1, 2]
            .map(
                (i) =>
                    ln(104, 121 + i * 62, 90, "d", 12) +
                    ln(220, 121 + i * 62, 150 - i * 20) +
                    ln(430, 121 + i * 62, 60, "a") +
                    (i < 2 ? path("o", `M100 ${156 + i * 62}h400`, 3) : ""),
            )
            .join(""),
    "summary-list-item": () =>
        fade(
            panel(440, 240) +
                [0, 2]
                    .map(
                        (i) =>
                            ln(104, 121 + i * 62, 90, "d", 12) +
                            ln(220, 121 + i * 62, 150 - i * 20) +
                            ln(430, 121 + i * 62, 60, "a"),
                    )
                    .join(""),
            0.5,
        ) +
        rect("af", 90, 162, 420, 54, 10) +
        ln(104, 183, 90, "d", 12) +
        ln(220, 183, 130) +
        ln(430, 183, 60, "a"),
    event: () =>
        card(110, 110, 380, 180, 14) +
        rect("a", 134, 134, 84, 30, 8) +
        rect("t", 134, 160, 84, 60, 8) +
        digits(2, 152, 174, 20, 26, "d", 30) +
        ln(242, 140, 190, "d", 14) +
        D.clock(250, 182, 9, "k", 3) +
        ln(270, 177, 120) +
        D.pin(250, 214, 9, "m") +
        ln(270, 209, 150) +
        button(134, 240, 110, 32),
    person: () =>
        card(150, 90, 300, 220, 14) +
        dot("t", 220, 160, 40) +
        D.user(220, 168, 24, "m") +
        ln(280, 140, 130, "d", 14) +
        ln(280, 170, 100) +
        path("o", "M174 220h252", 3) +
        ln(174, 244, 200) +
        ln(174, 270, 160),
    organization: () =>
        card(150, 90, 300, 220, 14) +
        rect("t", 180, 120, 80, 80, 12) +
        shape(
            "d",
            "M198 184v-44h20v-12h24v56zM206 150h6v6h-6zM206 164h6v6h-6zM226 138h6v6h-6zM226 152h6v6h-6zM226 166h6v6h-6z",
        ) +
        ln(280, 140, 130, "d", 14) +
        ln(280, 170, 100) +
        path("o", "M174 220h252", 3) +
        ln(174, 244, 200) +
        ln(174, 270, 160),
    place: () =>
        card(150, 70, 300, 260, 14) +
        rect("t", 150, 70, 300, 130, 14) +
        rect("t", 150, 170, 300, 30, 0) +
        path("o", "M150 150q80-50 150 0t150-10M230 70v130M360 70v130", 3) +
        D.pin(300, 136, 26, "a") +
        ln(174, 226, 160, "d", 14) +
        ln(174, 256, 220) +
        ln(174, 282, 150),
    "addressograph-box": () =>
        rect("f", 110, 100, 380, 200, 6, ' style="stroke-width:5"') +
        ln(134, 128, 220, "d", 16) +
        ln(134, 164, 150) +
        ln(134, 190, 180) +
        rect("t", 134, 228, 150, 48, 4) +
        [3, 6, 2, 8, 3, 5, 2, 7, 3, 6, 2, 4].reduce(
            (a, w, i) => {
                a.s += rect("d", a.x, 236, w, 32, 1);
                a.x += w + 5;
                return a;
            },
            { x: 144, s: "" },
        ).s +
        rect("c1", 380, 124, 90, 34, 6) +
        ln(394, 136, 62, "w"),
    "international-patient-summary": () =>
        card(110, 40, 380, 320, 12) +
        rect("a", 110, 40, 380, 56, 12) +
        rect("a", 110, 76, 380, 20, 0) +
        D.user(142, 68, 12, "w") +
        ln(168, 62, 160, "w", 12) +
        ring("wk", 456, 68, 12, 3) +
        path("wk", "M444 68h24M456 56q-10 12 0 24q10-12 0-24", 2) +
        [0, 1, 2]
            .map(
                (i) =>
                    ln(134, 118 + i * 78, 110, "d", 12) +
                    ln(134, 144 + i * 78, 300 - i * 40) +
                    ln(134, 166 + i * 78, 220 - i * 30) +
                    (i < 2 ? path("o", `M134 ${186 + i * 78}h332`, 2) : ""),
            )
            .join(""),
    "international-patient-summary-section": () =>
        fade(
            card(110, 40, 380, 320, 12) +
                rect("a", 110, 40, 380, 56, 12) +
                [0, 2]
                    .map(
                        (i) =>
                            ln(134, 118 + i * 78, 110, "d", 12) +
                            ln(134, 144 + i * 78, 300 - i * 40),
                    )
                    .join(""),
            0.5,
        ) +
        rect("af", 122, 184, 356, 86, 8) +
        ln(134, 196, 110, "d", 12) +
        ln(134, 222, 260) +
        ln(134, 244, 190),
    dial: () =>
        dot("s", 300, 200, 86) +
        ring("o", 300, 200, 86, 4) +
        Array.from({ length: 12 }, (_, i) => {
            const a = (Math.PI / 6) * i;
            return path(
                i < 5 ? "ak" : "o",
                `M${Math.round(300 + 100 * Math.sin(a))} ${Math.round(200 - 100 * Math.cos(a))}L${Math.round(300 + 112 * Math.sin(a))} ${Math.round(200 - 112 * Math.cos(a))}`,
                5,
            );
        }).join("") +
        path("ak", "M300 200l44 44", 10) +
        dot("a", 300, 200, 12),
    "dial-group": () =>
        [0, 1, 2]
            .map((i) => {
                const x = 160 + i * 140,
                    a = [0.8, 2.4, 4.2][i];
                return (
                    dot("s", x, 190, 48) +
                    ring("o", x, 190, 48, 4) +
                    path(
                        "ak",
                        `M${x} 190L${Math.round(x + 34 * Math.sin(a))} ${Math.round(190 - 34 * Math.cos(a))}`,
                        8,
                    ) +
                    dot("a", x, 190, 8) +
                    ln(x - 30, 262, 60)
                );
            })
            .join(""),

    "mockup-browser": () =>
        card(70, 60, 460, 280, 14) +
        rect("t", 70, 60, 460, 50, 14) +
        rect("t", 70, 90, 460, 20, 0) +
        dots3(94, 85) +
        rect("s", 170, 72, 300, 26, 13) +
        D.lock(188, 84, 5, "k", 3) +
        ln(204, 81, 120, "m", 7) +
        screen(90, 126, 420, 196),
    "mockup-window": () =>
        card(90, 70, 420, 260, 14) +
        rect("t", 90, 70, 420, 44, 14) +
        rect("t", 90, 96, 420, 18, 0) +
        dots3(114, 92) +
        ln(240, 87, 120, "d", 8) +
        screen(108, 128, 384, 184),
    "mockup-shell": () =>
        rect("d", 90, 70, 420, 260, 14, ' filter="url(#sh)"') +
        dots3(114, 94) +
        [
            [150, "a"],
            [220, "w"],
            [120, "m"],
            [180, "w"],
        ]
            .map(
                ([w, c], i) =>
                    chev(122, 136 + i * 34, "r", 5, "wk", 3) + ln(140, 131 + i * 34, w, c),
            )
            .join("") +
        rect("w", 140, 262, 12, 22, 2),
    "mockup-laptop": () =>
        rect("d", 130, 70, 340, 220, 14) +
        screen(144, 84, 312, 192) +
        shape("m", "M80 290h440l-20 34h-400z") +
        rect("d", 260, 290, 80, 8, 4),
    "mockup-phone-portrait": () =>
        rect("d", 220, 30, 160, 340, 28) + screen(232, 56, 136, 288) + rect("m", 276, 40, 48, 8, 4),
    "mockup-phone-landscape": () =>
        rect("d", 110, 110, 380, 180, 28) +
        screen(140, 122, 320, 156) +
        rect("m", 120, 176, 8, 48, 4),
    "mockup-tablet-portrait": () =>
        rect("d", 180, 30, 240, 340, 22) + screen(196, 50, 208, 300) + dot("m", 300, 40, 4),
    "mockup-tablet-landscape": () =>
        rect("d", 90, 80, 420, 250, 22) + screen(110, 96, 380, 218) + dot("m", 100, 205, 4),
    "mockup-watch": () =>
        rect("m", 250, 30, 100, 80, 12) +
        rect("m", 250, 290, 100, 80, 12) +
        rect("d", 220, 100, 160, 200, 40) +
        rect("s", 236, 116, 128, 168, 28) +
        D.clock(300, 190, 40, "ak", 7) +
        rect("d", 380, 170, 14, 40, 6),
};

function dots3(x, y) {
    return dot("c1", x, y, 6) + dot("c2", x + 20, y, 6) + dot("c3", x + 40, y, 6);
}
function lock2(x, y) {
    return D.lock(x, y, 16, "ak", 6);
}
