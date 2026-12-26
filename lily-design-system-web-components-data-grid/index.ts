/**
 * Barrel re-export for `<lily-data-grid>`. Importing this module registers the custom element under the tag name
 * `"lily-data-grid"` (idempotent). Import the class from `./data-grid` to register a different tag name yourself.
 */

import { DataGrid, nextDataGridId } from "./data-grid.js";
export { DataGrid, nextDataGridId };
export type {
    DataGridCellContext,
    DataGridCellEdit,
    DataGridColumn,
    DataGridExport,
    DataGridFooterContext,
    DataGridLabels,
    DataGridNode,
    DataGridProps,
    DataGridRow,
    DataGridSelectionMode,
    DataGridSort,
    DataGridSortDirection,
} from "./data-grid.js";
export * from "./export-data.js";
export * from "./cell-types.js";
export { foldText, highlightSegments, matchesSearch, searchTerms } from "./search-text.js";
export type { SearchSegment } from "./search-text.js";
export {
    findTypeaheadMatch,
    isTypeaheadKey,
    nextTypeaheadState,
    TYPEAHEAD_RESET_MS,
} from "./typeahead.js";
export type { TypeaheadState } from "./typeahead.js";
export {
    EMPTY_HISTORY,
    HISTORY_LIMIT,
    historyKey,
    recordEdit,
    redoEdit,
    undoEdit,
} from "./edit-history.js";
export type { EditHistory, EditRecord } from "./edit-history.js";
export {
    ANNOUNCEMENT_LABELS,
    CONTROL_LABELS,
    missingLabels,
    requiredLabels,
} from "./label-coverage.js";
export type { LabelFeatures, LabelKind } from "./label-coverage.js";

export { columnFacets } from "./column-facets.js";
export type { ColumnFacets, FacetValue } from "./column-facets.js";
export { applyRowChanges } from "./row-changes.js";
export type { RowChangeResult, RowChanges, SkippedRowChange } from "./row-changes.js";
export type { PendingRows } from "./data-grid-hold.js";
export type { DataGridProcessing } from "./data-grid-pipeline.js";
export type {
    ViewStateDrop,
    ViewStateDropReason,
    ViewStatePart,
    ViewStateReport,
} from "./data-grid-view-state.js";

if (typeof customElements !== "undefined" && !customElements.get("lily-data-grid")) {
    customElements.define("lily-data-grid", DataGrid);
}
