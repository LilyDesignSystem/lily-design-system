// HongKongIdentityCardView component
//
// A headless read-only display of Hong Kong's Identity Card Number.
// Format: One or two letters, six digits and a check digit in parentheses, such as A123456(3). The check
//   digit is 0 to 9 or A. Each letter counts as A=10 to Z=35, and a single letter is preceded by a space
//   counted as 36; the eight values are multiplied by 9,8,7,6,5,4,3,2 and summed, and the check digit is 11
//   minus the sum's Modulus-11 remainder (0 when the remainder is 0, and A when the result is 10).
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/hong-kong-identity-card-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identification_number#Hong Kong

import { IdentifierView } from "../lib/identifier-view.js";

export class HongKongIdentityCardView extends IdentifierView {
    protected readonly baseClass = "hong-kong-identity-card-view";
}
