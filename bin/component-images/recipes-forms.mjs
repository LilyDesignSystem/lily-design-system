// Recipes: inputs, fields, groups, selects and forms.
import * as D from "./draw.mjs";
import { GX, GY, button, field, panel, typed } from "./kit.mjs";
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
    minus,
    chev,
    arrow,
    star,
    face,
    caret,
} = D;

const swatches = (cls, y = 200, r = 22, gap = 62) =>
    cls.map((c, i) => dot(c, 300 + (i - (cls.length - 1) / 2) * gap, y, r)).join("");
const slider = (x, y, w, at, c = "a") =>
    rect("t", x, y - 5, w, 10, 5) +
    rect(c, x, y - 5, w * at, 10, 5) +
    dot("s", x + w * at, y, 15) +
    ring("ak", x + w * at, y, 15, 4);
const stepper = (x, y) => chev(x, y - 10, "u", 7, "k", 4) + chev(x, y + 10, "d", 7, "k", 4);
const digits = (count, x0, y, w = 14, gap = 22, c = "d") =>
    Array.from({ length: count }, (_, i) => rect(c, x0 + i * gap, y, w, 20, 3)).join("");

export default {
    input: () => field(typed(150) + caret(330, GY)),
    "text-input": () => field(typed(170, "d"), "af") + caret(350, GY),
    "email-input": () =>
        field(
            typed(90) +
                ring("k", 282, GY, 9, 4) +
                path("k", "M291 179v12q0 6 7 6q8 0 8-12a24 22 0 1 0-10 19", 4) +
                ln(318, 183, 60),
        ),
    "tel-input": () =>
        field(
            digits(3, 172, 178) +
                digits(4, 250, 178) +
                shape("d", "M410 174q-4 14 6 24t24 6l2-8l-9-4l-5 4q-7-3-10-10l4-5l-4-9z"),
        ),
    "url-input": () => field(D.link(190, GY, 11) + typed(0) + ln(218, 183, 150)),
    "number-input": () =>
        field(digits(3, 172, 178) + path("o", "M400 158v60", 3) + stepper(425, GY)),
    "password-input": () => field(D.dots(232, GY, "d", 22, 6, 6) + D.eye(GX, GY, 12)),
    "search-input": () => field(D.search(184, GY, 11) + ln(208, 183, 130)),
    "date-input": () =>
        field(
            digits(2, 172, 178) +
                digits(2, 226, 178) +
                digits(4, 280, 178) +
                D.calendar(GX, GY + 2, 12),
        ),
    "time-input": () =>
        field(
            digits(2, 172, 178) +
                dot("d", 222, 182, 3) +
                dot("d", 222, 194, 3) +
                digits(2, 234, 178) +
                D.clock(GX, GY, 13),
        ),
    "date-time-local-input": () =>
        field(
            digits(2, 168, 178, 12, 18) +
                digits(2, 212, 178, 12, 18) +
                digits(4, 256, 178, 12, 18) +
                path("o", "M338 170v36", 3) +
                digits(2, 350, 178, 12, 18) +
                D.clock(GX, GY, 11),
        ),
    "month-input": () =>
        field(
            ln(172, 183, 90, "d") +
                digits(4, 276, 178) +
                D.calendar(GX, GY + 2, 12) +
                rect("a", 414, 192, 12, 8, 2),
        ),
    "week-input": () =>
        field(
            digits(4, 172, 178) +
                ln(266, 183, 30) +
                digits(2, 306, 178) +
                D.calendar(GX, GY + 2, 12) +
                rect("a", 410, 190, 20, 5, 2),
        ),
    "time-picker-input": () =>
        field(
            digits(2, 172, 178) +
                dot("d", 222, 182, 3) +
                dot("d", 222, 194, 3) +
                digits(2, 234, 178) +
                D.clock(GX, GY, 13),
            "af",
        ) +
        card(150, 232, 300, 96, 10) +
        [0, 1, 2].map((i) => rect(i === 1 ? "a" : "t", 172 + i * 90, 252, 76, 56, 8)).join(""),
    "color-input": () => field(rect("a", 164, 168, 44, 40, 6) + ln(224, 183, 110)),
    "file-input": () =>
        field(
            rect("t", 162, 166, 120, 44, 8) +
                D.upload(184, 186, 10, "k", 4) +
                ln(204, 183, 60, "d") +
                ln(298, 183, 120),
        ),
    "image-file-input": () =>
        field(
            rect("t", 162, 166, 120, 44, 8) +
                D.upload(184, 186, 10, "k", 4) +
                ln(204, 183, 60, "d") +
                D.picture(300, 166, 60, 44),
        ),
    "image-input": () =>
        card(200, 110, 200, 150) + D.picture(214, 124, 172, 122) + D.cursor(372, 232, "a"),
    "hidden-input": () =>
        ln(150, 126, 110, "m", 12) +
        rect("g", 150, 154, 300, 68, 10) +
        D.eye(300, GY, 14, "o") +
        path("o", "M282 206l36-36", 5),
    "checkbox-input": () =>
        rect("a", 160, 172, 56, 56, 10) +
        check(187, 201, 13, "wk", 7) +
        ln(240, 186, 180, "d", 12) +
        ln(240, 210, 120),
    "radio-input": () =>
        ring("ak", 188, 200, 26, 5) +
        dot("a", 188, 200, 13) +
        ln(240, 186, 180, "d", 12) +
        ln(240, 210, 120),
    "range-input": () => ln(150, 150, 110, "d", 12) + slider(150, 210, 300, 0.62),
    slider: () =>
        slider(130, 200, 340, 0.4) +
        card(238, 120, 56, 40, 8) +
        ln(250, 135, 32, "d") +
        shape("s", "M258 158h16l-8 10z"),
    "angle-slider-range-input": () =>
        ring("o", 300, 200, 82, 12) +
        path("ak", "M300 118a82 82 0 0 1 71 123", 12) +
        dot("s", 371, 241, 17) +
        ring("ak", 371, 241, 17, 4) +
        path("k", "M300 200l71 41", 4) +
        dot("d", 300, 200, 6),
    "button-input": () => button(210, 172, 180, 56, "f") + ln(250, 195, 100, "d"),
    "submit-input": () =>
        button(210, 172, 180, 56) + ln(240, 195, 80, "w") + arrow(350, 200, "r", 9, "wk", 4),
    "reset-input": () =>
        button(210, 172, 180, 56, "f") +
        path("k", "M252 200a14 14 0 1 0 5-11m-6-4v10h10", 4) +
        ln(282, 195, 76, "d"),
    "currency-input": () =>
        field(
            rect("t", 153, 157, 54, 62, 8) +
                ring("k", 180, GY, 12, 4) +
                path("k", "M180 180v16", 4) +
                digits(3, 222, 178) +
                dot("d", 290, 196, 3) +
                digits(2, 300, 178),
        ),
    "postal-code-input": () =>
        field(D.pin(184, GY, 13) + digits(3, 210, 178) + digits(3, 290, 178)),
    "iban-input": () =>
        field(
            rect("a", 168, 176, 40, 24, 4) +
                [0, 1, 2].map((i) => digits(4, 222 + i * 72, 180, 12, 15)).join(""),
        ),
    "one-time-password-input": () =>
        ln(180, 126, 110, "d", 12) +
        [0, 1, 2, 3, 4, 5]
            .map(
                (i) =>
                    rect(i === 3 ? "af" : "f", 132 + i * 58, 156, 46, 62, 8) +
                    (i < 3 ? dot("d", 155 + i * 58, 187, 6) : ""),
            )
            .join("") +
        caret(329, 187),
    "measurement-instance-input": () =>
        field(
            digits(3, 172, 178) +
                path("o", "M330 158v60", 3) +
                ln(346, 183, 50, "d") +
                chev(GX + 6, GY, "d", 6, "k", 4),
        ),
    "measurement-system-input": () =>
        field(
            path("k", "M172 198h120M172 198v-14M202 198v-8M232 198v-14M262 198v-8M292 198v-14", 4) +
                chev(GX, GY, "d", 7, "k", 4),
        ),
    "measurement-unit-input": () =>
        field(
            ln(172, 183, 70, "d") + rect("a", 260, 174, 50, 28, 14) + chev(GX, GY, "d", 7, "k", 4),
        ),
    "color-radio-input": () =>
        dot("a", 300, 200, 44) + ring("ak", 300, 200, 58, 5) + check(298, 202, 14, "wk", 7),
    "emoji-character-radio-input": () =>
        face(300, 200, 44, 1, "ak", 6) + ring("o", 300, 200, 60, 4),
    "five-face-rating-radio-input": () => face(300, 196, 46, 1, "ak", 6) + ln(260, 262, 80, "d"),
    "five-star-rating-radio-input": () => star(300, 196, 54) + ln(260, 268, 80, "d"),
    "net-promoter-score-radio-input": () =>
        rect("a", 262, 162, 76, 76, 12) + ln(282, 193, 36, "w", 14) + ln(260, 256, 80, "d"),
    "red-amber-green-radio-input": () => dot("c2", 300, 200, 40) + ring("k", 300, 200, 54, 5),
    "red-orange-yellow-green-blue-radio-input": () =>
        dot("c5", 300, 200, 40) + ring("k", 300, 200, 54, 5) + dot("s", 300, 200, 12),
    "text-area-input": () =>
        ln(150, 96, 110, "d", 12) +
        rect("f", 150, 124, 300, 180, 10) +
        ln(172, 150, 240) +
        ln(172, 176, 200) +
        ln(172, 202, 220) +
        path("o", "M426 292l12-12M434 294l6-6", 3),
    "text-area-input-with-character-counter": () =>
        ln(150, 96, 110, "d", 12) +
        rect("f", 150, 124, 300, 150, 10) +
        ln(172, 150, 240) +
        ln(172, 176, 200) +
        rect("t", 150, 290, 300, 10, 5) +
        rect("a", 150, 290, 190, 10, 5) +
        digits(3, 394, 310, 12, 18, "a"),
    "text-input-with-search": () =>
        field(typed(130) + rect("a", 386, 157, 61, 62, 8) + D.search(416, GY, 11, "wk")),
    "input-with-mask": () =>
        field(
            digits(2, 172, 178) +
                path("o", "M222 204l12-32", 4) +
                digits(2, 244, 178) +
                path("o", "M294 204l12-32", 4) +
                [0, 1, 2, 3].map((i) => rect("g", 316 + i * 22, 178, 14, 20, 3)).join(""),
        ),
    "input-group": () =>
        rect("t", 130, 154, 70, 68, 10) +
        ln(148, 183, 34, "d") +
        rect("f", 196, 154, 208, 68, 0) +
        ln(216, 183, 120) +
        rect("a", 400, 154, 70, 68, 10) +
        arrow(435, 188, "r", 9, "wk", 4),
    "password-input-or-text-input-div": () =>
        field(
            ln(172, 183, 60, "d") +
                D.dots(266, GY, "d", 18, 5, 4) +
                rect("t", 386, 164, 54, 48, 8) +
                D.eye(413, GY, 11),
        ),
    "pin-input-div": () =>
        [0, 1, 2, 3]
            .map(
                (i) =>
                    rect(i === 2 ? "af" : "f", 168 + i * 70, 160, 54, 76, 10) +
                    (i < 2 ? dot("d", 195 + i * 70, 198, 8) : ""),
            )
            .join(""),
    "tag-input-div": () =>
        field(
            [0, 1]
                .map(
                    (i) =>
                        rect("t", 162 + i * 92, 170, 82, 36, 18) +
                        ln(174 + i * 92, 183, 40, "d") +
                        cross(228 + i * 92, 188, 5, "k", 3),
                )
                .join("") + caret(356, GY),
        ),
    "quantity-input-div": () =>
        rect("f", 180, 162, 240, 76, 12) +
        path("o", "M256 162v76M344 162v76", 3) +
        minus(218, 200, 10) +
        plus(382, 200, 10, "ak") +
        digits(2, 280, 188, 16, 24),
    "date-time-now-input": () =>
        field(
            digits(2, 172, 178) +
                digits(2, 222, 178) +
                D.clock(302, GY, 12) +
                rect("a", 356, 166, 82, 44, 8) +
                dot("w", 376, 188, 5) +
                ln(390, 183, 36, "w"),
        ),
    "mentions-input": () =>
        field(ln(172, 183, 60) + ln(240, 183, 70, "a")) +
        card(240, 214, 190, 110, 10) +
        [0, 1]
            .map((i) => D.user(266, 246 + i * 44, 10) + ln(288, 241 + i * 44, 110, i ? "m" : "d"))
            .join(""),
    "address-input": () =>
        field(D.pin(184, GY, 13) + ln(208, 183, 150)) +
        card(150, 232, 300, 100, 10) +
        [0, 1]
            .map((i) => D.pin(176, 260 + i * 40, 8, "m") + ln(196, 255 + i * 40, 200 - i * 40))
            .join(""),
    label: () => ln(150, 150, 200, "a", 18) + rect("g", 150, 184, 300, 68, 10),
    hint: () =>
        ln(150, 110, 130, "d", 12) + ln(150, 138, 240, "a", 10) + rect("f", 150, 166, 300, 68, 10),
    "error-message": () =>
        ln(150, 106, 130, "d", 12) +
        D.warn(160, 148, 11, "c1") +
        ln(180, 142, 200, "c1") +
        rect("f", 150, 166, 300, 68, 10, ' style="stroke:#dc2626;stroke-width:4"'),
    field: () =>
        panel(360, 220) +
        ln(150, 116, 120, "d", 12) +
        ln(150, 142, 220) +
        rect("f", 150, 166, 300, 62, 10) +
        ln(170, 192, 120) +
        ln(150, 250, 180, "a"),
    fieldset: () =>
        rect("f", 120, 100, 360, 220, 12) +
        rect("bg", 144, 88, 150, 24, 0) +
        ln(152, 94, 134, "d", 14) +
        [0, 1]
            .map((i) => ln(148, 142 + i * 84, 90, "d") + rect("f", 148, 160 + i * 84, 304, 46, 8))
            .join(""),
    "repeatable-fieldset": () =>
        fadeBox(128, 84) +
        rect("f", 112, 112, 340, 150, 12) +
        ln(136, 136, 120, "d", 12) +
        rect("f", 136, 164, 292, 46, 8) +
        cross(424, 138, 7) +
        rect("a", 112, 284, 150, 46, 10) +
        plus(140, 307, 8, "wk", 4) +
        ln(160, 302, 80, "w"),
    "range-fieldset": () =>
        rect("f", 110, 110, 380, 180, 12) +
        rect("bg", 134, 98, 130, 24, 0) +
        ln(142, 104, 114, "d", 14) +
        rect("f", 134, 176, 140, 60, 8) +
        ln(150, 201, 70) +
        ln(288, 201, 24, "d", 8) +
        rect("f", 326, 176, 140, 60, 8) +
        ln(342, 201, 70),
    "checkbox-group": () =>
        rect("f", 130, 90, 340, 230, 12) +
        rect("bg", 154, 78, 130, 24, 0) +
        ln(162, 84, 114, "d", 14) +
        [0, 1, 2]
            .map(
                (i) =>
                    rect(i < 2 ? "a" : "f", 160, 126 + i * 60, 36, 36, 6) +
                    (i < 2 ? check(177, 145 + i * 60, 8, "wk", 5) : "") +
                    ln(214, 139 + i * 60, 180 - i * 30),
            )
            .join(""),
    "radio-group": () =>
        rect("f", 130, 90, 340, 230, 12) +
        rect("bg", 154, 78, 130, 24, 0) +
        ln(162, 84, 114, "d", 14) +
        [0, 1, 2]
            .map(
                (i) =>
                    ring(i === 1 ? "ak" : "o", 178, 144 + i * 60, 17, 4) +
                    (i === 1 ? dot("a", 178, 144 + i * 60, 8) : "") +
                    ln(214, 139 + i * 60, 180 - i * 30),
            )
            .join(""),
    "color-radio-group": () =>
        panel(380, 150) + swatches(["c1", "c2", "c3", "a", "d"]) + ring("ak", 362, 200, 30, 4),
    "emoji-character-radio-group": () =>
        panel(400, 150) +
        [0, 1, 2, 3]
            .map((i) => face(174 + i * 84, 200, 26, [1, 0.3, -0.6, 1][i], i === 0 ? "ak" : "k", 4))
            .join("") +
        ring("ak", 174, 200, 36, 3),
    "five-face-rating-radio-group": () =>
        panel(440, 150) +
        [0, 1, 2, 3, 4]
            .map((i) => face(132 + i * 84, 200, 26, -1 + i * 0.5, i === 3 ? "ak" : "k", 4))
            .join(""),
    "five-star-rating-radio-group": () =>
        panel(440, 150) +
        [0, 1, 2, 3, 4].map((i) => star(132 + i * 84, 200, 30, i < 4 ? "a" : "m")).join(""),
    "net-promoter-score-radio-group": () =>
        panel(500, 150) +
        Array.from({ length: 11 }, (_, i) =>
            rect(i === 8 ? "a" : "t", 66 + i * 43, 180, 36, 40, 6),
        ).join("") +
        ln(66, 240, 60) +
        ln(474, 240, 60),
    "red-amber-green-radio-group": () =>
        panel(360, 150) + swatches(["c1", "c2", "c3"], 200, 30, 96) + ring("k", 396, 200, 42, 5),
    "red-orange-yellow-green-blue-radio-group": () =>
        panel(460, 150) +
        swatches(["c1", "c5", "c6", "c3", "c4"], 200, 26, 80) +
        ring("k", 380, 200, 36, 5),
    "numeric-rating-scale-picker": () =>
        panel(500, 170) +
        path("o", "M80 216h440", 6) +
        Array.from({ length: 11 }, (_, i) =>
            dot(i === 6 ? "a" : "m", 80 + i * 44, 216, i === 6 ? 16 : 9),
        ).join("") +
        rect("a", 320, 148, 48, 34, 6) +
        shape("a", "M336 180h16l-8 12z"),
    "date-field": () =>
        rect("bg", 0, 0, 1, 1) +
        ln(130, 110, 150, "d", 14) +
        [
            ["f", 130, 90],
            ["f", 238, 90],
            ["af", 346, 124],
        ]
            .map(
                ([c, x, w], i) =>
                    ln(x, 150, 44, "m", 8) +
                    rect(c, x, 168, w, 66, 8) +
                    digits(i === 2 ? 4 : 2, x + 16, 191, 14, 22),
            )
            .join(""),
    "date-range": () =>
        rect("f", 92, 166, 180, 68, 10) +
        D.calendar(124, 202, 11) +
        ln(148, 195, 96) +
        arrow(300, 200, "r", 12, "ak") +
        rect("f", 328, 166, 180, 68, 10) +
        D.calendar(360, 202, 11) +
        ln(384, 195, 96),
    "body-map": () =>
        panel(300, 320) +
        dot("m", 300, 86, 26) +
        rect("m", 262, 118, 76, 120, 24) +
        rect("m", 226, 122, 28, 104, 14) +
        rect("m", 346, 122, 28, 104, 14) +
        rect("m", 266, 232, 30, 110, 15) +
        rect("m", 304, 232, 30, 110, 15) +
        dot("a", 320, 160, 13) +
        ring("ak", 320, 160, 22, 4),
    select: () => field(typed(130, "d") + chev(GX, GY, "d", 8)),
    "multi-select": () =>
        rect("f", 170, 90, 260, 220, 10) +
        [0, 1, 2, 3]
            .map(
                (i) =>
                    (i === 1 || i === 2 ? rect("a", 176, 100 + i * 50, 248, 46, 6) : "") +
                    ln(196, 118 + i * 50, 150 - i * 12, i === 1 || i === 2 ? "w" : "m"),
            )
            .join(""),
    option: () =>
        card(170, 110, 260, 180, 10) +
        [0, 1, 2]
            .map(
                (i) =>
                    (i === 1 ? rect("a", 176, 168, 248, 52, 6) + check(398, 195, 8, "wk", 5) : "") +
                    ln(196, 134 + i * 56, 140, i === 1 ? "w" : "m"),
            )
            .join(""),
    "theme-select": () =>
        field(
            dot("a", 186, GY, 13) +
                shape("d", "M186 175a13 13 0 0 1 0 26z") +
                typed(0) +
                ln(212, 183, 110, "d") +
                chev(GX, GY, "d", 8),
        ),
    "theme-select-option": () =>
        card(170, 110, 260, 180, 10) +
        [0, 1, 2]
            .map(
                (i) =>
                    (i === 0 ? rect("t", 176, 116, 248, 52, 6) : "") +
                    dot(["a", "d", "c3"][i], 204, 142 + i * 56, 13) +
                    ln(232, 137 + i * 56, 130, i === 0 ? "d" : "m"),
            )
            .join(""),
    "select-with-extras": () =>
        field(typed(110, "d") + cross(388, GY, 6, "k", 4) + chev(GX, GY, "d", 8), "af") +
        card(150, 232, 300, 110, 10) +
        rect("t", 162, 244, 276, 36, 6) +
        D.search(180, 262, 8, "k", 4) +
        ln(200, 290, 150) +
        ln(200, 314, 110),
    "multi-select-with-extras": () =>
        field(
            [0, 1]
                .map(
                    (i) =>
                        rect("a", 162 + i * 86, 170, 76, 36, 18) + ln(174 + i * 86, 183, 36, "w"),
                )
                .join("") + chev(GX, GY, "d", 8),
            "af",
        ) +
        card(150, 232, 300, 110, 10) +
        [0, 1]
            .map(
                (i) =>
                    rect(i ? "f" : "a", 168, 250 + i * 40, 24, 24, 5) +
                    ln(206, 257 + i * 40, 150 - i * 30),
            )
            .join(""),
    form: () =>
        panel(340, 300) +
        [0, 1]
            .map((i) => ln(156, 82 + i * 84, 90, "d") + rect("f", 156, 100 + i * 84, 288, 46, 8))
            .join("") +
        button(156, 272, 130, 48) +
        ln(182, 291, 78, "w"),
    "data-filter-form": () =>
        panel(460, 130) +
        rect("f", 96, 172, 130, 56, 8) +
        chev(204, 200, "d", 6, "k", 4) +
        ln(110, 195, 60) +
        rect("f", 236, 172, 130, 56, 8) +
        chev(344, 200, "d", 6, "k", 4) +
        ln(250, 195, 60) +
        button(378, 172, 126, 56) +
        path("wk", "M420 190h42l-15 16v12l-12-6v-6z", 4),
    "inline-edit-form": () =>
        panel(360, 240) +
        [0, 1].map((i) => ln(148, 116 + i * 70, 80, "d") + ln(148, 138 + i * 70, 170)).join("") +
        rect("af", 140, 172, 320, 60, 8) +
        path("ak", "M410 216l22-22l8 8l-22 22h-8z", 4) +
        button(148, 264, 90, 40) +
        rect("f", 250, 264, 90, 40, 8),
    "newsletter-signup": () =>
        panel(440, 200) +
        ln(110, 124, 200, "d", 14) +
        ln(110, 152, 280) +
        rect("f", 110, 196, 250, 60, 10) +
        ln(130, 221, 130) +
        button(372, 196, 118, 60) +
        shape("w", "M408 212h46v28h-46z") +
        path("ak", "M408 212l23 16l23-16", 3),
    "chat-composer": () =>
        card(90, 150, 420, 110, 16) +
        ln(116, 180, 220) +
        caret(344, 185) +
        plus(124, 232, 8) +
        dot("a", 472, 226, 22) +
        arrow(472, 226, "u", 9, "wk", 4),
    "file-upload": () =>
        rect("g", 130, 110, 340, 180, 14) +
        D.upload(300, 170, 18, "ak", 7) +
        ln(230, 220, 140, "d") +
        ln(250, 244, 100),
    "signature-pad": () =>
        panel(400, 220) +
        path("ak", "M130 232c20-60 40-60 46-20s20 10 34-10s20 30 40 10s30-40 50-10s30 10 50 0", 5) +
        path("o", "M130 262h340", 3) +
        cross(142, 246, 6, "k", 3),
    autosuggest: () =>
        field(typed(70, "d") + caret(250, GY), "af") +
        card(150, 232, 300, 110, 10) +
        rect("t", 156, 238, 288, 46, 6) +
        ln(172, 256, 70, "d") +
        ln(246, 256, 90) +
        ln(172, 304, 70, "d") +
        ln(246, 304, 60),
    combobox: () =>
        field(typed(100, "d") + chev(GX, GY, "u", 8, "ak"), "af") +
        card(150, 232, 300, 110, 10) +
        rect("a", 156, 238, 288, 46, 6) +
        ln(172, 256, 140, "w") +
        ln(172, 304, 110),
    listbox: () =>
        card(170, 80, 260, 240, 10) +
        [0, 1, 2, 3]
            .map(
                (i) =>
                    (i === 2 ? rect("a", 176, 86 + i * 57, 248, 54, 6) : "") +
                    ln(196, 108 + i * 57, 150 - i * 10, i === 2 ? "w" : "m"),
            )
            .join(""),
    cascader: () =>
        card(80, 100, 440, 200, 10) +
        path("o", "M226 100v200M372 100v200", 3) +
        [0, 1, 2]
            .map((col) =>
                [0, 1, 2]
                    .map(
                        (i) =>
                            (i === col
                                ? rect("t", 86 + col * 146, 112 + i * 58, 134, 50, 6) +
                                  chev(204 + col * 146, 137 + i * 58, "r", 6, "ak", 4)
                                : "") +
                            ln(100 + col * 146, 132 + i * 58, 80, i === col ? "d" : "m"),
                    )
                    .join(""),
            )
            .join(""),
    "tree-select": () =>
        field(typed(100, "d") + chev(GX, GY, "d", 8), "af") +
        card(150, 232, 300, 120, 10) +
        chev(172, 256, "d", 5, "k", 4) +
        ln(190, 251, 120, "d") +
        check(206, 286, 6, "ak", 4) +
        ln(224, 281, 110) +
        ln(224, 311, 90),
    "transfer-list": () =>
        card(70, 90, 190, 220, 10) +
        card(340, 90, 190, 220, 10) +
        [0, 1, 2]
            .map(
                (i) =>
                    rect(i === 1 ? "a" : "f", 88, 116 + i * 56, 22, 22, 4) +
                    ln(122, 122 + i * 56, 110) +
                    (i < 2 ? ln(360, 122 + i * 56, 130) : ""),
            )
            .join("") +
        rect("a", 276, 160, 48, 34, 8) +
        arrow(300, 177, "r", 8, "wk", 4) +
        rect("f", 276, 206, 48, 34, 8) +
        arrow(300, 223, "l", 8, "k", 4),
    "wheel-picker": () =>
        card(220, 60, 160, 280, 14) +
        rect("t", 228, 172, 144, 56, 8) +
        [0, 1, 2, 3, 4]
            .map((i) =>
                D.fade(
                    ln(
                        270 - (i === 2 ? 10 : 0),
                        90 + i * 55,
                        i === 2 ? 80 : 60,
                        i === 2 ? "a" : "m",
                        i === 2 ? 14 : 10,
                    ),
                    1 - Math.abs(i - 2) * 0.3,
                ),
            )
            .join(""),
    "segment-group": () =>
        rect("t", 120, 166, 360, 68, 12) +
        card(126, 172, 116, 56, 8) +
        ln(152, 195, 64, "a") +
        ln(270, 195, 64) +
        ln(388, 195, 64),
    "toggle-group": () =>
        rect("f", 150, 166, 300, 68, 12) +
        rect("a", 250, 166, 100, 68, 0) +
        path("o", "M250 166v68M350 166v68", 3) +
        ln(176, 195, 48) +
        ln(276, 195, 48, "w") +
        ln(376, 195, 48),
    "button-group": () =>
        rect("f", 135, 170, 330, 60, 10) +
        path("o", "M245 170v60M355 170v60", 3) +
        [0, 1, 2].map((i) => ln(160 + i * 110, 195, 60, "d")).join(""),
};

function fadeBox(x, y) {
    return D.fade(rect("f", x, y, 340, 150, 12), 0.6);
}
