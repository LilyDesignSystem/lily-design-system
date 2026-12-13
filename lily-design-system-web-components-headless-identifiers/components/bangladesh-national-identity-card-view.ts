// BangladeshNationalIdentityCardView component
//
// A headless read-only display of Bangladesh's National ID (NID) number.
// Format: Three lengths are in use: 13 digits on the older laminated cards, 17 digits (the 13-digit number
//   with the four-digit year of birth in front) and 10 digits on the smart card since 2016, nine of them
//   random and the last a check digit whose algorithm is not published. Accept all three lengths.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/bangladesh-national-identity-card-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identity_card_(Bangladesh)

import { IdentifierView } from "../lib/identifier-view.js";

export class BangladeshNationalIdentityCardView extends IdentifierView {
    protected readonly baseClass = "bangladesh-national-identity-card-view";
}
