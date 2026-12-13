// UruguayCedulaDeIdentidadView component
//
// A headless read-only display of Uruguay's Cedula de Identidad Number.
// Format: Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with
//   zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the
//   amount that brings the sum to the next multiple of 10 (0 when it already is one).
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/uruguay-cedula-de-identidad-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identification_number#Uruguay

import { IdentifierView } from "../lib/identifier-view.js";

export class UruguayCedulaDeIdentidadView extends IdentifierView {
    protected readonly baseClass = "uruguay-cedula-de-identidad-view";
}
