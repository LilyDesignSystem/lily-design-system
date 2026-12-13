// GuatemalaCodigoUnicoDeIdentificacionView component
//
// A headless read-only display of Guatemala's Código Único de Identificación (CUI).
// Format: Thirteen digits, written 4-5-4 on the DPI card: eight assigned in sequence, one check digit, then
//   two for the department and two for the municipality of birth (RENAP). RENAP does not publish the
//   check-digit formula; open-source validators use weights 2 to 9 over the first eight digits, modulo 11,
//   but that is not confirmed by the registry.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/guatemala-codigo-unico-de-identificacion-view/index.md (canonical contract)
//   - https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf

import { IdentifierView } from "../lib/identifier-view.js";

export class GuatemalaCodigoUnicoDeIdentificacionView extends IdentifierView {
    protected readonly baseClass = "guatemala-codigo-unico-de-identificacion-view";
}
