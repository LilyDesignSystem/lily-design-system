// SriLankaNationalIdentityCardView component
//
// A headless read-only display of Sri Lanka's National Identity Card (NIC) number.
// Format: Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth,
//   the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits
//   (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check
//   digit. The check-digit algorithm is not published.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/sri-lanka-national-identity-card-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka)

import { IdentifierView } from "../lib/identifier-view.js";

export class SriLankaNationalIdentityCardView extends IdentifierView {
    protected readonly baseClass = "sri-lanka-national-identity-card-view";
}
