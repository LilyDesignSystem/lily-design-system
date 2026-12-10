// The one image every national identifier component shares: an identity card with a grouped number.
import { card, dot, ln, rect, user, check } from "./draw.mjs";

export default {
    "national-identifier": () =>
        card(130, 100, 340, 200, 16) +
        rect("a", 130, 100, 340, 44, 16) +
        rect("a", 130, 124, 340, 20, 0) +
        ln(154, 116, 120, "w", 12) +
        rect("t", 154, 166, 84, 104, 8) +
        user(196, 214, 26, "m") +
        ln(262, 172, 150, "d", 12) +
        ln(262, 198, 110) +
        [0, 1, 2]
            .map((g) =>
                [0, 1, 2].map((i) => rect("d", 262 + g * 62 + i * 17, 236, 12, 22, 3)).join(""),
            )
            .join("") +
        dot("a", 446, 278, 16) +
        check(445, 279, 6, "wk", 4),
};
