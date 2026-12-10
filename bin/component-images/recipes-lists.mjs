// Recipes: lists, their items, the navigation areas built from them, and links.
//
// A family (accordion, check, tree, ...) has one marker. Its list shows every row alike; its list item brings one row
// forward and fades the others; its nav puts the rows in a titled area with the current one marked; its link is one
// underlined row.
import * as D from "./draw.mjs";
import { panel } from "./kit.mjs";
const { rect, card, ln, dot, path, shape, ring, check, cross, plus, chev, arrow, fade } = D;

const W = [170, 130, 150, 110];
const pill = (x, y, on) =>
    rect("m", x - 4, y - 8, 28, 16, 8) + rect(on ? "a" : "d", x - 4, y - 8, 14, 16, 8);
const pulse = (x, y, c) => path(c, `M${x - 6} ${y}h8l4-10l6 20l4-10h8`, 4);
const V = {
    accordion: (x, y, i, on) => chev(x + 8, y, i === 1 ? "d" : "r", 6, on ? "ak" : "k", 4),
    check: (x, y, i) =>
        rect(i < 2 ? "a" : "f", x - 2, y - 11, 22, 22, 5) +
        (i < 2 ? check(x + 8, y + 1, 5, "wk", 3.5) : ""),
    contents: (x, y, i, on) =>
        rect(on ? "a" : "d", x - 2, y - 9, 12, 18, 3) +
        (i % 2 ? rect("m", x + 14, y - 9, 8, 18, 3) : ""),
    step: (x, y, i, on) =>
        (i < 3 ? path("o", `M${x + 9} ${y + 14}v20`, 4) : "") +
        dot(i === 0 || on ? "a" : "m", x + 9, y, 13) +
        (i === 0 ? check(x + 8, y + 1, 5, "wk", 3.5) : ""),
    task: (x, y, i, on) =>
        rect(on ? "a" : ["c3", "m", "m", "t"][i], x + 204, y - 12, 66, 24, 12) +
        dot("d", x + 8, y, 4),
    timeline: (x, y, i, on) =>
        path("o", `M${x + 9} ${y - 24}v48`, 4) +
        dot("s", x + 9, y, 10) +
        ring(on ? "ak" : "k", x + 9, y, 10, 4),
    tour: (x, y, i, on) =>
        ring(on ? "ak" : "k", x + 9, y, 12, 4) +
        dot(on ? "a" : "d", x + 9, y, 4) +
        (i < 3 ? path("o", `M${x + 9} ${y + 15}v18`, 3) : ""),
    tree: (x, y, i, on) =>
        (i ? path("o", `M${x - 6} ${y - 30}v30h${i > 1 ? 22 : 10}`, 3) : "") +
        (i < 2
            ? chev(x + 8 + (i ? 12 : 0), y, "d", 5, on ? "ak" : "k", 4)
            : dot("d", x + 24, y, 4)),
    nest: (x, y, i, on) =>
        dot(on ? "a" : "d", x + 8, y, 5) + chev(x + 262, y, "r", 6, on ? "ak" : "k", 4),
    sortable: (x, y, i, on) =>
        D.grip(x + 6, y, on ? "d" : "m") +
        chev(x + 250, y - 1, "u", 5, on ? "ak" : "k", 4) +
        chev(x + 272, y + 1, "d", 5, on ? "ak" : "k", 4),
    collection: (x, y, i, on) => rect(on ? "a" : "t", x - 6, y - 16, 32, 32, 6),
    do: (x, y) => dot("c3", x + 9, y, 12) + check(x + 8, y + 1, 5, "wk", 3.5),
    dont: (x, y) => dot("c1", x + 9, y, 12) + cross(x + 9, y, 4.5, "wk", 3.5),
    document: (x, y, i, on) => D.doc(x + 9, y, 12, on ? "af" : "f"),
    icon: (x, y, i, on) => [D.star, D.heart, D.bell, D.pin][i](x + 9, y, 11, on ? "a" : "d"),
    section: (x, y, i, on) => rect(on ? "a" : "m", x - 4, y - 14, 6, 28, 3),
    validation: (x, y, i) => (i % 2 ? cross(x + 9, y, 6, "k", 4) : check(x + 8, y + 1, 6, "ak", 4)),
    record: (x, y, i, on) =>
        rect(on ? "af" : "f", x - 2, y - 12, 22, 24, 4) + rect("d", x + 3, y - 15, 12, 6, 2),
    "allergy-record": (x, y, i, on) => D.warn(x + 9, y, 11, on ? "c1" : "c2"),
    "medication-record": (x, y, i, on) => pill(x, y, on),
    "problem-record": (x, y, i, on) => pulse(x + 4, y, on ? "ak" : "k"),
    "immunization-record": (x, y, i, on) =>
        shape(on ? "a" : "d", `M${x + 9} ${y - 13}l12 5v8q0 9-12 13q-12-4-12-13v-8z`) +
        check(x + 8, y + 1, 4, "wk", 3),
    "procedure-record": (x, y, i, on) =>
        dot(on ? "a" : "d", x + 9, y, 12) + plus(x + 9, y, 6, "wk", 4),
    "device-record": (x, y, i, on) =>
        rect(on ? "a" : "d", x, y - 10, 20, 20, 4) +
        path(
            on ? "ak" : "k",
            `M${x - 5} ${y - 5}h5M${x - 5} ${y + 5}h5M${x + 20} ${y - 5}h5M${x + 20} ${y + 5}h5`,
            3,
        ),
};

const vrow = (kind, i, on, x = 168, y0 = 128, dy = 48) =>
    V[kind](x, y0 + i * dy, i, on) + ln(x + 36, y0 + i * dy - 5, W[i], on ? "d" : "m");
const list = (kind) => () =>
    panel(330, 240) + [0, 1, 2, 3].map((i) => vrow(kind, i, false)).join("");
const item = (kind) => () =>
    fade(panel(330, 240) + [0, 2, 3].map((i) => vrow(kind, i, false)).join(""), 0.45) +
    card(122, 150, 356, 52, 10) +
    rect("af", 122, 150, 356, 52, 10) +
    vrow(kind, 1, true);
const nav = (kind) => () =>
    card(150, 46, 300, 308, 14) +
    ln(176, 74, 120, "d", 14) +
    path("o", "M150 104h300", 3) +
    rect("a", 150, 164, 6, 44, 3) +
    [0, 1, 2, 3].map((i) => vrow(kind, i, i === 1, 182, 138, 48)).join("");
const lk = (x, y, w, c = "a") => ln(x, y, w, c, 12) + rect(c, x, y + 18, w, 3, 1.5);

// Horizontal families.
const crumb = (i, c) =>
    ln(96 + i * 140, 195, 86, c) + (i < 2 ? chev(206 + i * 140, 200, "r", 6, "k", 4) : "");
const page = (i, c, y = 172) => rect(c, 132 + i * 60, y, 48, 56, 8);
const bubble = (i, c) =>
    i % 2 ? rect(c, 250, 96 + i * 76, 220, 56, 16) : rect(c, 130, 96 + i * 76, 240, 56, 16);

export default {
    ...Object.fromEntries(
        [
            "accordion",
            "check",
            "contents",
            "step",
            "task",
            "timeline",
            "tour",
            "tree",
            "nest",
            "sortable",
            "collection",
            "do",
            "dont",
            "document",
            "icon",
            "section",
            "validation",
            "record",
            "allergy-record",
            "medication-record",
            "problem-record",
            "immunization-record",
            "procedure-record",
            "device-record",
        ].map((k) => [`${k}-list`, list(k)]),
    ),
    ...Object.fromEntries(
        [
            "accordion",
            "check",
            "contents",
            "step",
            "task",
            "timeline",
            "tour",
            "tree",
            "nest",
            "sortable",
            "collection",
            "do",
            "dont",
            "document",
            "icon",
            "section",
            "validation",
            "record",
            "allergy-record",
            "medication-record",
            "problem-record",
            "immunization-record",
            "procedure-record",
            "device-record",
        ].map((k) => [`${k}-list-item`, item(k)]),
    ),
    ...Object.fromEntries(
        ["accordion", "contents", "section", "tree", "nest"].map((k) => [`${k}-nav`, nav(k)]),
    ),

    "breadcrumb-list": () => [0, 1, 2].map((i) => crumb(i, "m")).join(""),
    "breadcrumb-list-item": () =>
        fade(crumb(0, "m") + crumb(2, "m"), 0.5) +
        rect("af", 222, 176, 118, 48, 8) +
        ln(236, 195, 86, "d"),
    "breadcrumb-nav": () =>
        card(70, 160, 460, 80, 12) +
        [0, 1].map((i) => crumb(i, "a")).join("") +
        ln(376, 195, 100, "d"),
    "breadcrumb-link": () =>
        ln(150, 195, 60) + chev(232, 200, "r", 6, "k", 4) + lk(256, 194, 120) + D.cursor(360, 214),
    "pagination-list": () =>
        [0, 1, 2, 3, 4, 5].map((i) => page(i, "f")).join("") +
        [1, 2, 3, 4].map((i) => ln(146 + i * 60, 195, 20, "d")).join("") +
        chev(156, 200, "l", 6, "k", 4) +
        chev(456, 200, "r", 6, "k", 4),
    "pagination-list-item": () =>
        fade([0, 1, 3, 4, 5].map((i) => page(i, "f")).join(""), 0.5) +
        rect("a", 246, 166, 60, 68, 10) +
        ln(262, 195, 28, "w"),
    "pagination-nav": () =>
        card(96, 150, 408, 100, 14) +
        [1, 2, 3, 4]
            .map(
                (i) =>
                    page(i, i === 2 ? "a" : "t", 172) +
                    ln(146 + i * 60, 195, 20, i === 2 ? "w" : "d"),
            )
            .join("") +
        arrow(150, 200, "l", 10, "ak", 4) +
        arrow(450, 200, "r", 10, "ak", 4),
    "pagination-link": () =>
        rect("f", 250, 160, 100, 80, 12) + lk(280, 190, 40) + D.cursor(330, 226),
    "chat-list": () =>
        [0, 1, 2]
            .map(
                (i) =>
                    bubble(i, i % 2 ? "a" : "s") +
                    ln(i % 2 ? 270 : 150, 119 + i * 76, 150, i % 2 ? "w" : "m"),
            )
            .join(""),
    "chat-list-item": () =>
        fade(bubble(0, "s") + bubble(2, "s"), 0.5) +
        bubble(1, "a") +
        ln(270, 188, 160, "w") +
        ln(270, 208, 90, "w", 6),
    "chat-nav": () =>
        card(150, 46, 300, 308, 14) +
        ln(176, 74, 120, "d", 14) +
        path("o", "M150 104h300", 3) +
        [0, 1, 2]
            .map(
                (i) =>
                    (i === 0 ? rect("t", 158, 116, 284, 68, 8) : "") +
                    D.user(192, 150 + i * 76, 14, i === 0 ? "a" : "m") +
                    ln(222, 138 + i * 76, 130, i === 0 ? "d" : "m") +
                    ln(222, 158 + i * 76, 180, "m", 7),
            )
            .join(""),

    "tree-menu": () =>
        panel(330, 250) +
        [0, 1, 2, 3].map((i) => vrow("tree", i, i === 2, 168, 124, 50)).join("") +
        rect("ak", 150, 202, 300, 44, 8, ' stroke-width="3" fill="none"'),
    "file-tree": () =>
        panel(330, 250) +
        D.folder(180, 126, 13, "a") +
        ln(204, 121, 120, "d") +
        path("o", "M180 144v96M180 174h20M180 222h20", 3) +
        D.folder(218, 174, 12) +
        ln(240, 169, 110) +
        D.doc(216, 222, 11) +
        ln(240, 217, 130) +
        D.doc(180, 270, 11) +
        ln(204, 265, 100),
    "navigation-menu": () =>
        card(60, 150, 480, 80, 12) +
        dot("a", 100, 190, 14) +
        [0, 1, 2].map((i) => ln(150 + i * 100, 185, 70, i === 0 ? "d" : "m")).join("") +
        rect("a", 150, 222, 70, 5, 2.5) +
        chev(476, 190, "d", 6, "k", 4) +
        ln(440, 185, 22),
    "rail-nav": () =>
        card(90, 50, 420, 300, 14) +
        rect("t", 90, 50, 84, 300, 14) +
        [0, 1, 2, 3]
            .map(
                (i) =>
                    (i === 1 ? rect("a", 104, 126, 56, 56, 12) : "") +
                    dot(i === 1 ? "w" : "d", 132, 94 + i * 60, 10),
            )
            .join("") +
        ln(204, 90, 180, "d", 14) +
        ln(204, 124, 260) +
        ln(204, 148, 220),
    "rail-link": () =>
        rect("t", 250, 110, 100, 180, 16) +
        rect("a", 266, 126, 68, 68, 14) +
        dot("w", 300, 160, 13) +
        ln(272, 210, 56, "a", 8) +
        D.cursor(322, 196),

    "accordion-link": () =>
        card(130, 168, 340, 64, 10) + chev(160, 200, "r", 7, "ak", 5) + lk(186, 190, 200),
    "action-link": () =>
        dot("a", 190, 200, 24) + arrow(190, 200, "r", 10, "wk", 5) + lk(232, 190, 190),
    "back-link": () => chev(196, 200, "l", 10, "ak", 6) + lk(222, 190, 150),
    "call-to-action": () =>
        rect("a", 150, 150, 300, 100, 16, ' filter="url(#sh)"') +
        ln(190, 192, 150, "w", 16) +
        arrow(392, 200, "r", 14, "wk", 6),
    "contents-link": () =>
        fade(ln(190, 130, 180) + ln(190, 250, 150), 0.6) +
        rect("d", 160, 184, 14, 22, 3) +
        lk(190, 190, 200),
    "digital-object-identifier-link": () =>
        rect("d", 130, 176, 70, 48, 8) +
        ln(144, 195, 42, "w") +
        lk(216, 190, 60) +
        path("ak", "M288 212l12-28", 4) +
        lk(312, 190, 130),
    "download-button": () =>
        rect("a", 180, 162, 240, 76, 12, ' filter="url(#sh)"') +
        D.download(226, 200, 13, "wk", 5) +
        ln(262, 194, 120, "w", 12),
    "email-link": () =>
        rect("f", 150, 172, 70, 56, 8) + path("k", "M150 176l35 28l35-28", 4) + lk(240, 190, 190),
    "tel-link": () =>
        shape("d", "M160 174q-6 22 10 38t38 10l3-13l-14-6l-8 6q-11-5-16-16l6-8l-6-14z") +
        lk(240, 190, 170),
    "go-to-next-section": () =>
        ln(170, 150, 200) +
        ln(170, 174, 150) +
        path("o", "M130 210h340", 3) +
        lk(240, 238, 160) +
        arrow(430, 246, "d", 12, "ak", 5),
    "go-to-previous-section": () =>
        lk(240, 138, 160) +
        arrow(430, 146, "u", 12, "ak", 5) +
        path("o", "M130 190h340", 3) +
        ln(170, 216, 200) +
        ln(170, 240, 150),
    "go-to-top": () =>
        fade(ln(150, 250, 220) + ln(150, 276, 170), 0.6) +
        dot("a", 300, 170, 44) +
        arrow(300, 170, "u", 18, "wk", 7) +
        path("wk", "M280 142h40", 6),
    "section-link": () =>
        rect("a", 150, 150, 8, 100, 4) + lk(180, 168, 180) + ln(180, 214, 240) + ln(180, 236, 150),
    "skip-link": () =>
        rect("g", 80, 70, 440, 260, 14) +
        rect("a", 100, 90, 190, 54, 8) +
        ln(120, 112, 110, "w", 12) +
        arrow(262, 117, "d", 8, "wk", 4) +
        path("ak", "M196 150q0 60 60 80", 4) +
        rect("t", 260, 196, 230, 110, 10) +
        ln(280, 220, 150, "d"),
    "tree-link": () =>
        path("o", "M170 150v50h28", 3) +
        dot("d", 170, 150, 6) +
        lk(214, 190, 180) +
        D.cursor(360, 212),
    "quick-exit-link": () =>
        rect("c1", 170, 160, 260, 80, 10, ' filter="url(#sh)"') +
        ln(200, 194, 110, "w", 12) +
        path("wk", "M352 180h28v40h-28M344 200h26m-9-9l9 9l-9 9", 5),
};
