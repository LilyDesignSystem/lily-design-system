// DataGrid — code-behind. See spec/index.md for the contract.
//
// Ported from the canonical Svelte package (lily-design-system-svelte-data-grid),
// translated to this catalog's idioms: partial-class code-behind, bindable
// parameters as a value plus a <Name>Changed EventCallback, AdditionalAttributes
// splatting instead of a headless `active` prop (the Blazor DataTable family has
// none), and focus calls by id where no component exposes an
// ElementReference (the same pattern KanbanBoard and DateTimePicker use).
//
// Deviations from the Svelte reference, all forced by Blazor (see spec/index.md § Blazor idioms):
//   * a key event carries no target element, so the grid cannot tell "a key pressed on the cell"
//     from "a key pressed on a widget inside it"; the grid's own editors stop their keys, and a
//     consumer's widgets in a cell are ordinary tab stops (no cell-entering model);
//   * a handler cannot conditionally preventDefault, so an arrow key may also scroll the page;
//   * the resize handle is keyboard-only (ArrowLeft/ArrowRight), with no pointer drag;
//   * an input method's Enter reports key "Process", which is how composition is ignored;
//   * a time-zone editor commits on Enter (focus leaving the pair is not observable);
//   * the file input is Blazor's InputFile (IBrowserFile, no File objects), and dropping onto it is the browser's own.

using System.Globalization;
using System.Text;
using System.Text.Json;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;
using Entry = LilyDesignSystem.Blazor.Helpers.GridPipeline.Entry;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>What a footer fragment receives.</summary>
public sealed record DataGridFooterContext(
    IReadOnlyList<DataGridColumn> Columns,
    IReadOnlyList<DataGridRow> Rows,
    IReadOnlyList<DataGridRow>? AllRows = null,
    Func<string, DataGridAggregate, object?>? Aggregate = null)
{
    /// <summary>A reduction of one column over every row that passes the filter (not only the current page), for a footer total; null when the column is unknown.</summary>
    public object? Total(string columnId, DataGridAggregate kind) => Aggregate?.Invoke(columnId, kind);
}

/// <summary>An interactive data grid over the headless DataTable family. See <c>spec/index.md</c>.</summary>
public partial class DataGrid : ComponentBase, IAsyncDisposable
{
    /// <summary>The script module, a static web asset of this package. The kanban board, the calendar and the Gantt chart use it too.</summary>
    public const string ModulePath = "./_content/LilyDesignSystem.Blazor.DataGrid/grid-dom.js";

    private static int _uid;

    // -------------------------------------------------------------------
    // Parameters
    // -------------------------------------------------------------------

    /// <summary>What a cell shows when its value is missing (null or ""), for example "—". A column's own <c>EmptyValue</c> wins. No default. The cell always carries <c>data-empty</c>.</summary>
    [Parameter] public string? EmptyValue { get; set; }

    /// <summary>Where missing values sort: <c>Last</c> (default) or <c>First</c>, in both directions.</summary>
    [Parameter] public DataGridNulls Nulls { get; set; } = DataGridNulls.Last;

    /// <summary>Limits the text filter to one column id, or "" (default) for every filterable column.</summary>
    [Parameter] public string FilterField { get; set; } = "";

    /// <summary>Called with the new <c>FilterField</c> after every change.</summary>
    [Parameter] public EventCallback<string> FilterFieldChanged { get; set; }

    /// <summary>A predicate over the rows, applied before the text filter; rows it rejects are not shown.</summary>
    [Parameter] public Func<DataGridRow, bool>? RowFilter { get; set; }

    /// <summary>The reading direction, "ltr" (default) or "rtl": in right-to-left the horizontal arrow keys swap. Blazor cannot read the DOM's <c>dir</c> without JS interop, so the consumer says.</summary>
    [Parameter] public string? Direction { get; set; }

    /// <summary>Called with the text before it goes on the clipboard; return false to take the copy over.</summary>
    [Parameter] public Func<DataGridCopy, bool>? CopyHandler { get; set; }

    /// <summary>Called after a copy was prepared (the text, the row count).</summary>
    [Parameter] public EventCallback<DataGridCopy> OnCopy { get; set; }

    /// <summary>Accessible name for the grid, passed through to DataTable.</summary>
    [Parameter, EditorRequired] public string Label { get; set; } = "";

    /// <summary>Optional visible caption, rendered as a literal <c>&lt;caption&gt;</c> (DataTable has no caption slot).</summary>
    [Parameter] public string? Caption { get; set; }

    /// <summary>Column definitions.</summary>
    [Parameter, EditorRequired] public IReadOnlyList<DataGridColumn> Columns { get; set; } = Array.Empty<DataGridColumn>();

    /// <summary>Row data.</summary>
    [Parameter, EditorRequired] public IReadOnlyList<DataGridRow> Rows { get; set; } = Array.Empty<DataGridRow>();

    /// <summary>BCP 47 culture name for the typed columns' formatting, collation and the numbers typed into a number editor. Never defaulted: with none, values show as stored.</summary>
    [Parameter] public string? Locale { get; set; }

    /// <summary>Derives a stable id per row. Defaults to the row's index in <c>Rows</c>.</summary>
    [Parameter] public Func<DataGridRow, int, string>? RowId { get; set; }

    /// <summary>Row selection mode.</summary>
    [Parameter] public DataGridSelectionMode SelectionMode { get; set; } = DataGridSelectionMode.None;

    /// <summary>Selected row ids. Bindable: <c>@bind-Selected</c>.</summary>
    [Parameter] public IReadOnlyList<string> Selected { get; set; } = Array.Empty<string>();
    [Parameter] public EventCallback<IReadOnlyList<string>> SelectedChanged { get; set; }

    /// <summary>What the select-all checkbox covers: every row the filter leaves, on every page (the default), or this page's rows.</summary>
    [Parameter] public DataGridSelectAllScope SelectAllScope { get; set; } = DataGridSelectAllScope.All;

    /// <summary>
    /// Keep every row where it is while <c>Rows</c> changes: values change in place, and rows that arrive, would move or no longer pass the
    /// filter wait until this is false again. A sort or search the person makes still applies at once; a new <c>RowFilter</c> waits. Needs a
    /// <c>RowId</c> that reads a real key.
    /// </summary>
    [Parameter] public bool HoldOrder { get; set; }

    /// <summary>Raised when what is waiting behind <c>HoldOrder</c> changes. All 0 when the hold ends.</summary>
    [Parameter] public EventCallback<DataGridPendingRows> OnPendingRows { get; set; }

    /// <summary>Raised when a saved view was found: which parts of it are now in force, and what was left out with the reason.</summary>
    [Parameter] public EventCallback<DataGridViewStateReport> OnViewRestore { get; set; }

    /// <summary>Text filter. Bindable: <c>@bind-Filter</c>.</summary>
    [Parameter] public string Filter { get; set; } = "";
    [Parameter] public EventCallback<string> FilterChanged { get; set; }

    /// <summary>Current sort. Bindable: <c>@bind-Sort</c>.</summary>
    [Parameter] public DataGridSort Sort { get; set; } = DataGridSort.None;
    [Parameter] public EventCallback<DataGridSort> SortChanged { get; set; }

    /// <summary>Column ids in display order. Bindable: <c>@bind-ColumnOrder</c>; columns it does not name follow in their <c>Columns</c> order.</summary>
    [Parameter] public IReadOnlyList<string> ColumnOrder { get; set; } = Array.Empty<string>();
    [Parameter] public EventCallback<IReadOnlyList<string>> ColumnOrderChanged { get; set; }

    /// <summary>Rows per page. Unset disables pagination.</summary>
    [Parameter] public int? PageSize { get; set; }

    /// <summary>Current 1-indexed page. Bindable: <c>@bind-Page</c>.</summary>
    [Parameter] public int Page { get; set; } = 1;
    [Parameter] public EventCallback<int> PageChanged { get; set; }

    /// <summary>
    /// Who filters, sorts and pages: the grid, over every row in <c>Rows</c> (the default), or your server. In server mode the grid shows <c>Rows</c> as given and in
    /// that order; the search, headers and pager only change <c>Filter</c>, <c>FilterField</c>, <c>Sort</c> and <c>Page</c>, for you to load by. <c>RowFilter</c>, a
    /// column's <c>Compare</c>, <c>Nulls</c> and <c>HoldOrder</c> then do nothing, and a selection, footer total or export covers only the rows loaded. Needs a
    /// <c>RowId</c> that reads a real key (§8.180).
    /// </summary>
    [Parameter] public DataGridProcessing Processing { get; set; } = DataGridProcessing.Client;

    /// <summary>
    /// In server mode, how many rows the server found on every page. It sets the pager and <c>aria-rowcount</c>, and says that <c>Rows</c> is one page. Leave it
    /// out when <c>Rows</c> is everything the server found: the grid then pages them itself (§8.181).
    /// </summary>
    [Parameter] public int? TotalRows { get; set; }

    /// <summary>If set, persist column widths / hidden columns / sort to <c>localStorage</c> (restored after the first render, so server rendering is unaffected).</summary>
    [Parameter] public string? StorageKey { get; set; }

    /// <summary>Turns a view saved by another version (given its version, 0 when it has none) into today's shape, or returns null to ignore it (P80-T5). What it returns is checked like any saved view.</summary>
    [Parameter] public Func<System.Text.Json.Nodes.JsonObject, int, System.Text.Json.Nodes.JsonNode?>? StorageUpgrade { get; set; }

    /// <summary>User-facing strings. See <see cref="DataGridLabels"/> — presence gates each control.</summary>
    [Parameter] public DataGridLabels Labels { get; set; } = new();

    /// <summary><c>Grid</c> (default): roving-tabindex grid. <c>Table</c>: a plain table with ordinary tab stops.</summary>
    [Parameter] public DataGridMode Mode { get; set; } = DataGridMode.Grid;

    /// <summary>Extra class on each body row.</summary>
    [Parameter] public Func<DataGridRow, string?>? RowClass { get; set; }

    /// <summary>Extra attributes on each body row.</summary>
    [Parameter] public Func<DataGridRow, IReadOnlyDictionary<string, object>?>? RowAttrs { get; set; }

    /// <summary>Enter on a body cell with no widget, or a click outside any widget.</summary>
    [Parameter] public EventCallback<(DataGridRow Row, string Id)> OnRowActivate { get; set; }

    /// <summary>Shown in one row spanning every column when no row is to be shown.</summary>
    [Parameter] public RenderFragment? Empty { get; set; }

    /// <summary>The consumer's words when the rows could not be loaded. They replace every row and <c>Empty</c>, in one role="alert": a load that failed is never shown as "no rows" (§8.156).</summary>
    [Parameter] public RenderFragment? Failed { get; set; }

    /// <summary>Rendered inside a <c>&lt;tfoot&gt;</c>.</summary>
    [Parameter] public RenderFragment<DataGridFooterContext>? Footer { get; set; }

    /// <summary>Sets <c>aria-busy</c> on the table.</summary>
    [Parameter] public bool Busy { get; set; }

    /// <summary>Wrap the table in a scrollable <c>data-grid-scroll</c> region. Default true.</summary>
    [Parameter] public bool Scroll { get; set; } = true;

    /// <summary>The file name without its extension. Default <c>"data-grid"</c>.</summary>
    [Parameter] public string ExportFilename { get; set; } = "data-grid";

    /// <summary>What an export holds: <c>View</c> (default) is every row the filter leaves, in the current sort and not just the shown page; <c>Selected</c> is only the selected rows.</summary>
    [Parameter] public DataGridExportScope ExportScope { get; set; } = DataGridExportScope.View;

    /// <summary><c>.xlsx</c> only: a <c>Formula</c> column keeps the live expression with the result cached. CSV and TSV always carry the result.</summary>
    [Parameter] public bool ExportFormulas { get; set; }

    /// <summary>Called with the file before it is saved. Return false to keep the grid from saving it (to upload it, say).</summary>
    [Parameter] public Func<DataGridExport, bool>? ExportHandler { get; set; }

    /// <summary>Raised with the file before it is saved (a notification; <see cref="ExportHandler"/> can veto).</summary>
    [Parameter] public EventCallback<DataGridExport> OnExport { get; set; }

    /// <summary>Raised after a cell edit is committed. The consumer updates <c>Rows</c>; the grid never mutates them.</summary>
    [Parameter] public EventCallback<DataGridCellEdit> OnCellEdit { get; set; }

    /// <summary>
    /// Saves an edit, for a save that can fail. While its task runs the cell is <c>aria-busy</c> and the editor stays open;
    /// <see cref="OnCellEdit"/> is raised once it has succeeded. A task that faults or is cancelled keeps the draft and says so with
    /// <c>Labels.SaveFailed</c>, or with your own reason when it throws <see cref="DataGridSaveException"/> (§8.170). Log other
    /// exceptions yourself: the grid shows none of their text and does not pass them on.
    /// </summary>
    [Parameter] public Func<DataGridCellEdit, Task>? CellEditHandler { get; set; }

    /// <summary>`File` columns: raised with the files the person chose. Lily does not upload: the consumer does, then updates <c>Rows</c>.</summary>
    [Parameter] public EventCallback<DataGridFilesSelected> OnFilesSelected { get; set; }

    /// <summary>`File` columns: raised when a file's remove button is pressed.</summary>
    [Parameter] public EventCallback<DataGridFileRemove> OnFileRemove { get; set; }

    /// <summary>Renders only the rows in view, in a scroll region (needs <c>Scroll</c>).</summary>
    [Parameter] public DataGridVirtualize? Virtualize { get; set; }
    /// <summary>The rows are part of a set whose size the consumer does not know: aria-rowcount="-1" (§8.151).</summary>
    [Parameter] public bool RowCountUnknown { get; set; }

    /// <summary>What the rows are a view of, in your words: the window and order, what is hidden and why, which sources did not answer. Shown above the rows as .data-grid-coverage and read as the table's description (§8.152).</summary>
    [Parameter] public string? CoverageLabel { get; set; }
    private string CoverageId => $"{_gridId}-coverage";

    /// <summary>Extra CSS class on the root.</summary>
    [Parameter] public string CssClass { get; set; } = "";

    /// <summary>Additional HTML attributes spread onto the root.</summary>
    [Parameter(CaptureUnmatchedValues = true)] public Dictionary<string, object>? AdditionalAttributes { get; set; }

    [Inject] private IJSRuntime JS { get; set; } = default!;
    private ScriptModule? _dom;
    private ScriptModule Dom => _dom ??= new ScriptModule(JS, ModulePath);

    /// <summary>Lets the script module go when the component leaves the page.</summary>
    public async ValueTask DisposeAsync()
    {
        if (_dom is not null) await _dom.DisposeAsync();
        GC.SuppressFinalize(this);
    }

    // -------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------

    private readonly string _gridId = $"data-grid-{Interlocked.Increment(ref _uid)}";
    private string _statusMessage = "";
    private readonly HashSet<string> _hiddenColumnIds = new();
    private readonly Dictionary<string, int> _columnWidths = new();
    private int _focusedRow = -1; // -1 = header row
    // The id of the row the roving position is on, so a sort, a filter or new rows keep it on the same record (§8.150).
    private string? _focusedRowId;
    private int _focusedCol;
    /// <summary>The row a Shift range runs from: an id, so sorting or filtering does not move it (P98-T4).</summary>
    private string? _anchorId;
    private bool _focusPending;
    // Whether a body cell holds the focus: a row that moves loses it, and it is put back on the record (§8.150).
    private bool _bodyHasFocus;
    private HeldRows.Order? _held;
    private DataGridPendingRows _pending = DataGridPendingRows.None;
    private DataGridPendingRows _reportedPending = DataGridPendingRows.None;
    private bool _focusEditorPending;
    private string? _focusRadioCell;
    private (string Row, string Column, object Key)? _rejectedRadio;
    // Set when typing opened the editor (EditOnType), so the caret goes after the typed key instead of selecting it.
    private bool _caretAtEnd;
    private string? _restoredKey; // the key whose view is on screen, so a new key's view is loaded too (P98-T16)
    // While the saved view is being read, nothing is saved over it, and what the person changes is kept (P108-T10).
    private bool _reading;
    private bool _sortChosen;
    private bool _orderChosen;
    private readonly HashSet<string> _widthsChosen = new();
    private readonly HashSet<string> _visibilityChosen = new();
    private bool _indeterminateDirty = true;
    private double _scrollTop;
    private string? _draggingColumnId;

    private GridEditing.Editing? _editing;
    // One save at a time, so its answer always has a cell to go back to (§8.170).
    private (string Row, string Column)? _saving;
    // What a cell with no editor says when its save failed (a radio choice, an undo).
    private (string Row, string Column, string Text)? _saveError;
    private bool _editorLeft; // the person moved on, so the focus is not brought back
    private bool _focusIfAway; // focus the active cell after the next render, but only when the window is not in use

    // A mouse or finger leaves the editor as it presses another control, before that control's click has come. Closing the editor
    // then would move the rows from under the pointer, and the click would be lost or reach another record (tasks.md P89-T1g). So the
    // commit waits for the release: the browser sends the click straight after it, before anything is drawn again.
    private static readonly string[] PressEvents = { "onmousedown", "onmouseup", "onmouseleave", "ondragstart", "oncontextmenu" };
    private bool _pressed;
    private bool _leftByPress;

    // Derived data, rebuilt by Recompute().
    private IReadOnlyList<DataGridColumn> _resolved = Array.Empty<DataGridColumn>();
    private IReadOnlyList<Entry> _entries = Array.Empty<Entry>();
    private IReadOnlyList<Entry> _filtered = Array.Empty<Entry>();
    private IReadOnlyList<Entry> _sorted = Array.Empty<Entry>();
    private IReadOnlyList<Entry> _pageEntries = Array.Empty<Entry>();
    private IReadOnlyList<DataGridColumn> _ordered = Array.Empty<DataGridColumn>();
    private IReadOnlyList<DataGridColumn> _visible = Array.Empty<DataGridColumn>();
    private IReadOnlyList<DataGridRow>? _resolvedFromRows;
    private IReadOnlyList<DataGridColumn>? _resolvedFromColumns;
    private string? _resolvedFromLocale;
    private Func<DataGridRow, int, string>? _indexedBy;
    private List<string[]> _searchIndex = new();
    private IReadOnlyList<DataGridColumn> _filterable = Array.Empty<DataGridColumn>();
    private EditHistory _history = EditHistory.Empty;
    private Typeahead.State _typeahead = new("", 0);
    private bool Rtl => string.Equals(Direction, "rtl", StringComparison.OrdinalIgnoreCase);
    private System.Runtime.CompilerServices.ConditionalWeakTable<DataGridRow, Dictionary<string, DataGridCellContext>> _cellCache = new();

    private bool IsGrid => Mode == DataGridMode.Grid;
    private bool HasSelection => SelectionMode != DataGridSelectionMode.None;
    private int ColOffset => HasSelection ? 1 : 0;
    private int LastCol => ColOffset + _visible.Count - 1;
    private string RootClass => $"data-grid {CssClass}".Trim();
    private string RootId => $"{_gridId}-root";
    private string ScrollId => $"{_gridId}-scroll";
    private string CellId(int row, int col) => $"{_gridId}-cell-{row}-{col}";
    // The rows are filtered, sorted and paged by the application's server; the grid only asks (P88-T1).
    private bool Server => Processing == DataGridProcessing.Server;
    /// <summary>Whether <c>Rows</c> is one page of a larger set already, so nothing is cut from it.</summary>
    private bool OnePage => Server && TotalRows is not null;
    private int Total => OnePage ? TotalRows!.Value : _sorted.Count;
    private GridPipeline.PagePlan Plan => GridPipeline.PlanPage(Total, Page, PageSize);
    private int PageCount => Plan.Count;
    private int ClampedPage => Plan.Page;
    private int PageStart => Plan.Start;
    /// <summary>Where this page starts in <c>_sorted</c>: at the first, when the rows are one page already.</summary>
    private int SliceStart => OnePage ? 0 : PageStart;
    // A grid whose rows could not be loaded shows none of them, whatever Rows still holds.
    private int ShownRows => Failed is null ? _pageEntries.Count : 0;
    private int ActiveRow => Math.Max(-1, Math.Min(_focusedRow, ShownRows - 1));
    private int ActiveCol => Math.Max(0, Math.Min(_focusedCol, LastCol));
    private bool Indexed => PageSize is not null || Virtualize is not null || OnePage;
    private int? RowCount => Failed is not null && (RowCountUnknown || Indexed) ? 1 : RowCountUnknown ? -1 : Indexed ? Total + 1 : null;
    private HashSet<string> _selectedIds = new();
    private GridState.Coverage _selectionCoverage;
    private Dictionary<string, long> _pinnedOffsets = new();
    private bool HasExportButtons => Labels.Copy is not null || Labels.ExportCsv is not null || Labels.ExportTsv is not null || Labels.ExportExcel is not null;
    private IReadOnlyList<DataGridColumn> HidableColumns => _resolved.Where(c => c.Hidable).ToList();

    // -------------------------------------------------------------------
    // Derived data
    // -------------------------------------------------------------------

    protected override void OnParametersSet()
    {
        // A parameter change can replace the table (Scroll) or the checkbox (SelectionMode).
        _indeterminateDirty = true;
        Recompute();
        AnnounceAnswer();
    }

    private static string FormatRaw(DataGridColumn column, DataGridRow row, object? value)
        => column.Format is not null ? column.Format(value, row) : value?.ToString() ?? "";

    /// <summary>Each cell's value and formatted text, read once per row object and column (reset when the columns are resolved again).</summary>
    private DataGridCellContext CellFor(DataGridColumn column, DataGridRow row)
    {
        var perRow = _cellCache.GetValue(row, _ => new Dictionary<string, DataGridCellContext>());
        if (!perRow.TryGetValue(column.Id, out var ctx))
        {
            var value = CellTypes.Raw(column, row);
            ctx = new DataGridCellContext(value, FormatRaw(column, row, value), row, column);
            perRow[column.Id] = ctx;
        }
        return ctx;
    }

    private void Recompute()
    {
        // Resolve the columns (type defaults, rollup and formula results) only when their inputs changed.
        var rowsChanged = !ReferenceEquals(_resolvedFromRows, Rows);
        if (rowsChanged || _indexedBy != RowId)
        {
            _entries = Rows.Select((row, index) => new Entry(row,
                RowId is null ? index.ToString(CultureInfo.InvariantCulture) : RowId(row, index))).ToList();
            _indexedBy = RowId;
        }
        if (rowsChanged || !ReferenceEquals(_resolvedFromColumns, Columns) || _resolvedFromLocale != Locale)
        {
            _resolved = Columns.Select(c => CellTypes.Resolve(c, Locale, Rows)).ToList();
            _resolvedFromColumns = Columns;
            _resolvedFromRows = Rows;
            _resolvedFromLocale = Locale;
            _cellCache = new();
            var filterable = _resolved.Where(c => c.Filterable).ToList();
            _filterable = filterable;
            _searchIndex = _entries.Select(entry => filterable.Select(column =>
            {
                var ctx = CellFor(column, entry.Row);
                return SearchText.Fold(column.FilterText is not null ? column.FilterText(ctx.Value, entry.Row) : ctx.Formatted);
            }).ToArray()).ToList();
        }

        _ordered = GridPipeline.OrderColumns(_resolved, ColumnOrder);
        // A hidden column is drawn anyway while nothing on screen could bring it back (P100-T1).
        _visible = Labels.ColumnVisibility is null
            ? _ordered
            : _ordered.Where(c => !(c.Hidable && _hiddenColumnIds.Contains(c.Id))).ToList();

        _pinnedOffsets = GridState.PinnedOffsets(_visible, WidthFor);
        _filtered = Server ? _entries : GridPipeline.FilterEntries(_entries, _searchIndex, _filterable, Filter, FilterField, RowFilter);
        _sorted = SortRows(_filtered);
        _pending = DataGridPendingRows.None;
        // A server's new order is an answer to what the person asked for, so it is never held back.
        if (HoldOrder && !Server)
            (_sorted, _held, _pending) = HeldRows.Hold(JsonSerializer.Serialize(new[] { Sort.ColumnId, Sort.Direction.ToString(), Filter, FilterField }), _held, _sorted, _entries, e => e.Id);
        else _held = null;

        _pageEntries = PageSize is { } size && size > 0 && !OnePage ? _sorted.Skip(SliceStart).Take(size).ToList() : _sorted;
        RefreshSelection();
        // The roving position follows its record by id; a record that has left the page leaves it where it is, clamped.
        if (_focusedRowId is not null)
        {
            var index = GridState.IndexOf(_pageEntries, _focusedRowId);
            if (index >= 0 && index != _focusedRow)
            {
                _focusedRow = index;
                if (_bodyHasFocus) _focusPending = true;
            }
        }
    }

    private IReadOnlyList<Entry> SortRows(IReadOnlyList<Entry> list)
        => Server ? list : GridPipeline.SortRows(list, _resolved, Sort, Nulls, Locale, CellFor);

    /// <summary>The sorted column, when it is hidden and so has no header to say what orders the rows (P100-T3).</summary>
    private string? HiddenSortText
        => Labels.HiddenSort is not null && Sort.Direction != DataGridSortDirection.None
            && _resolved.FirstOrDefault(c => c.Id == Sort.ColumnId) is { } column && !_visible.Contains(column)
            ? Labels.HiddenSort(column.Header, Sort.Direction)
            : null;
    private string HiddenSortId => $"{_gridId}-hidden-sort-{Sort.ColumnId}";
    /// <summary>The id of the words that say which keys move a column, when there are such words and a column to move (P89-T2).</summary>
    private string? MoveHintId
        => IsGrid && !string.IsNullOrEmpty(Labels.ColumnMoveHint) && _visible.Count > 1 && _visible.Any(c => c.Movable) ? $"{_gridId}-column-move-hint" : null;
    /// <summary>What a header is read with: what its rollup is, and which keys move it.</summary>
    private string? HeaderDescription(DataGridColumn column)
    {
        var ids = new List<string>();
        if (column.Type == DataGridCellType.Rollup && Labels.RollupDescription is not null) ids.Add($"{_gridId}-{column.Id}-description");
        if (column.Movable && MoveHintId is { } hint) ids.Add(hint);
        return ids.Count > 0 ? string.Join(" ", ids) : null;
    }
    private string? DescribedBy
    {
        get
        {
            var ids = new List<string>();
            if (!string.IsNullOrEmpty(CoverageLabel)) ids.Add(CoverageId);
            if (HiddenSortText is not null) ids.Add(HiddenSortId);
            return ids.Count > 0 ? string.Join(" ", ids) : null;
        }
    }

    // -------------------------------------------------------------------
    // Announcements, sorting, filtering
    // -------------------------------------------------------------------

    private void Announce(string? message)
    {
        if (!string.IsNullOrEmpty(message)) _statusMessage = message;
    }

    private string? AriaSortFor(DataGridColumn column)
    {
        if (!column.Sortable) return null;
        var direction = Sort.ColumnId == column.Id ? Sort.Direction : DataGridSortDirection.None;
        return direction switch { DataGridSortDirection.Ascending => "ascending", DataGridSortDirection.Descending => "descending", _ => "none" };
    }

    private async Task ToggleSortAsync(DataGridColumn column)
    {
        if (!column.Sortable) return;
        var next = GridState.NextSort(Sort, column.Id);
        Sort = next;
        _sortChosen = true;
        Recompute();
        Announce(Labels.SortAnnouncement?.Invoke(column.Header, next.Direction));
        await SortChanged.InvokeAsync(next);
        await PersistAsync();
    }

    /// <summary>A value the cell treats as missing: null or an empty string.</summary>
    private static bool IsMissing(object? value) => GridPipeline.IsMissing(value);

    private string? EmptyTextFor(DataGridColumn column) => column.EmptyValue ?? EmptyValue;

    private async Task OnSearchFieldChangeAsync(ChangeEventArgs args)
    {
        FilterField = args.Value?.ToString() ?? "";
        await SearchedAsync(() => FilterFieldChanged.InvokeAsync(FilterField));
    }

    /// <summary>What was loaded when a search was asked of the server, whose rows are not here yet; null when none is awaited (§8.182).</summary>
    private string? _askedAt;

    /// <summary>What the application has loaded, as one text to compare. New rows are known by their ids: an application may well build a new list of the same rows each time it draws.</summary>
    private string Loaded() => JsonSerializer.Serialize(new object?[] { _entries.Select(e => e.Id), TotalRows, Busy, Failed is not null });

    /// <summary>What follows a search: back to page 1, tell the application, and say what was found, in server mode once it is here.</summary>
    private async Task SearchedAsync(Func<Task> tell)
    {
        // Before the application is told: it may answer at once.
        if (Server) _askedAt = Loaded();
        var turned = Page != 1;
        Page = 1;
        Recompute();
        await tell();
        if (turned) await PageChanged.InvokeAsync(1);
        if (!Server) Announce(Labels.FilterAnnouncement?.Invoke(_filtered.Count, Rows.Count));
    }

    /// <summary>Say what a search found, when its rows are here.</summary>
    private void AnnounceAnswer()
    {
        if (_askedAt is null) return;
        var loaded = Loaded();
        if (loaded == _askedAt) return;
        if (Busy || Failed is not null)
        {
            _askedAt = loaded;
            return;
        }
        _askedAt = null;
        Announce(Labels.PageStatus?.Invoke(ClampedPage, PageCount, Total));
    }

    /// <summary>Escape in the search field clears it.</summary>
    private async Task OnSearchKeyDownAsync(KeyboardEventArgs args)
    {
        if (args.Key == "Escape" && Filter.Length > 0) await SetFilterAsync("");
    }

    private Task OnFilterInputAsync(ChangeEventArgs args) => SetFilterAsync(args.Value?.ToString() ?? "");

    private async Task SetFilterAsync(string value)
    {
        Filter = value;
        await SearchedAsync(() => FilterChanged.InvokeAsync(Filter));
    }

    // -------------------------------------------------------------------
    // Selection
    // -------------------------------------------------------------------

    private bool IsSelected(string id) => _selectedIds.Contains(id);
    // The rows the select-all checkbox covers: every page of what the filter leaves, or this page.
    private IReadOnlyList<Entry> SelectAllEntries => SelectAllScope == DataGridSelectAllScope.Page ? _pageEntries : _sorted;
    private string? SelectAllName => Labels.SelectAllCount?.Invoke(SelectAllEntries.Count) ?? Labels.SelectAll;
    private bool AllSelected => _selectionCoverage.All;

    private void RefreshSelection()
    {
        _selectedIds = Selected.ToHashSet();
        var coverage = SelectionMode == DataGridSelectionMode.Multiple
            ? GridState.SelectionCoverage(_selectedIds, SelectAllEntries)
            : default;
        _indeterminateDirty |= coverage.Mixed != _selectionCoverage.Mixed;
        _selectionCoverage = coverage;
    }

    private Task SetSelectedAsync(IReadOnlyList<string> next)
    {
        Selected = next;
        RefreshSelection();
        // A slow callback must not overwrite a later selection's announcement.
        Announce(Labels.SelectionAnnouncementWithHidden is { } withHidden
            ? withHidden(next.Count, GridState.HiddenSelectionCount(_selectedIds, _entries, _sorted))
            : Labels.SelectionAnnouncement?.Invoke(next.Count));
        return SelectedChanged.InvokeAsync(next);
    }

    /// <summary>The row is found by its record: the click can come after a saved edit has moved it.</summary>
    private Task ToggleRowAsync(string id, bool shift, bool ctrlOrMeta)
    {
        var index = GridState.IndexOf(_sorted, id);
        return index < 0 ? Task.CompletedTask : ToggleRowAsync(index, shift, ctrlOrMeta);
    }

    /// <summary><paramref name="index"/> is the row's position in the sorted entries: <c>SliceStart</c> plus its place on the page.</summary>
    private Task ToggleRowAsync(int index, bool shift = false, bool ctrlOrMeta = false)
    {
        var next = GridState.NextSelection(SelectionMode, Selected, _sorted, index, _anchorId, shift, ctrlOrMeta);
        if (next is null) return Task.CompletedTask;
        _anchorId = _sorted[index].Id;
        return SetSelectedAsync(next);
    }

    private Task ToggleSelectAllAsync()
    {
        // The browser clears the indeterminate property on click, even if a parent restores the selection.
        _indeterminateDirty = true;
        return SetSelectedAsync(GridState.NextSelectAll(Selected, SelectAllEntries, AllSelected));
    }

    // -------------------------------------------------------------------
    // Column resize (keyboard), visibility, pagination
    // -------------------------------------------------------------------

    private const int MinColumnWidth = GridState.MinColumnWidth;

    private int? WidthFor(DataGridColumn column) => _columnWidths.TryGetValue(column.Id, out var w) ? w : column.Width;

    /// <summary>Inline style of a column's cells: its width, and its alignment where one is set.</summary>
    private string? CellStyle(DataGridColumn column)
    {
        var parts = new List<string>();
        if (WidthFor(column) is { } width && width > 0) parts.Add($"width:{width}px");
        // A width is only a wish to the browser, which squeezes a table whose columns do not all fit. One the person chose is kept.
        if (_columnWidths.TryGetValue(column.Id, out var chosen)) parts.Add($"min-width:{chosen}px");
        var align = column.Align switch { DataGridAlign.Start => "start", DataGridAlign.Center => "center", DataGridAlign.End => "end", _ => null };
        if (align is not null) parts.Add($"text-align:{align}");
        if (_pinnedOffsets.TryGetValue(column.Id, out var offset)) parts.Add($"--data-grid-pinned-offset:{offset}px");
        return parts.Count > 0 ? string.Join(";", parts) : null;
    }

    /// <summary>A reduction of one column over every row that passes the filter (not only the current page), for a footer total.</summary>
    private object? FooterAggregate(string columnId, DataGridAggregate kind)
    {
        var column = _resolved.FirstOrDefault(c => c.Id == columnId);
        if (column is null) return null;
        return CellTypes.AggregateValues(kind, _sorted.Select(e => CellTypes.Raw(column, e.Row)).ToList());
    }

    private static string? AlignName(DataGridColumn column)
        => column.Align switch { DataGridAlign.Start => "start", DataGridAlign.Center => "center", DataGridAlign.End => "end", _ => null };

    private static string? PinnedName(DataGridColumn column)
        => column.Pinned switch { DataGridPinned.Start => "start", DataGridPinned.End => "end", _ => null };

    private static string? TypeName(DataGridColumn column) => column.Type switch
    {
        DataGridCellType.None => null,
        DataGridCellType.TimeZone => "time-zone",
        var t => t.ToString().ToLowerInvariant(),
    };

    private async Task OnResizeKeyDownAsync(DataGridColumn column, KeyboardEventArgs args)
    {
        var key = GridMotion.LogicalKey(args.Key, Rtl);
        if (key is not ("ArrowRight" or "ArrowLeft")) return;
        _columnWidths[column.Id] = GridState.Resize(WidthFor(column), key == "ArrowRight");
        _widthsChosen.Add(column.Id);
        _pinnedOffsets = GridState.PinnedOffsets(_visible, WidthFor);
        await PersistAsync();
    }

    private async Task ToggleColumnVisibilityAsync(string columnId)
    {
        if (!_hiddenColumnIds.Remove(columnId)) _hiddenColumnIds.Add(columnId);
        _visibilityChosen.Add(columnId);
        Recompute();
        await PersistAsync();
    }

    private async Task GoToPageAsync(int next)
    {
        var target = Math.Min(Math.Max(next, 1), PageCount);
        if (target == ClampedPage) return;
        Page = target;
        Recompute();
        Announce(Labels.PageAnnouncement?.Invoke(target, PageCount));
        await PageChanged.InvokeAsync(target);
    }

    // -------------------------------------------------------------------
    // Column reorder
    // -------------------------------------------------------------------

    /// <summary>Move <paramref name="columnId"/> to sit at <paramref name="toVisibleIndex"/> among the visible columns. Returns whether it moved.</summary>
    private async Task<bool> MoveColumnAsync(string columnId, int toVisibleIndex)
    {
        var move = GridState.MoveColumn(_visible, _ordered, columnId, toVisibleIndex);
        if (move is null) return false;
        var column = _resolved.First(c => c.Id == columnId);
        ColumnOrder = move.Order;
        _orderChosen = true;
        Recompute();
        Announce(Labels.ColumnMoveAnnouncement?.Invoke(column.Header, move.Position, move.Count));
        await ColumnOrderChanged.InvokeAsync(move.Order);
        await PersistAsync();
        return true;
    }

    private void OnHeaderDragStart(DataGridColumn column)
    {
        _draggingColumnId = column.Movable ? column.Id : null;
    }

    private async Task OnHeaderDropAsync(DataGridColumn target)
    {
        var id = _draggingColumnId;
        _draggingColumnId = null;
        if (id is null || id == target.Id || !target.Movable || !_visible.Any(c => c.Id == id && c.Movable)) return;
        var to = _visible.ToList().FindIndex(c => c.Id == target.Id);
        if (to >= 0) await MoveColumnAsync(id, to);
    }

    // -------------------------------------------------------------------
    // Windowing (virtualize)
    // -------------------------------------------------------------------

    private IReadOnlyList<GridPipeline.RenderItem> RenderItems()
        => GridPipeline.WindowItems(ShownRows, Virtualize, _scrollTop, ActiveRow);

    private async Task OnScrollAsync()
    {
        if (Virtualize is null) return;
        _scrollTop = await Dom.CallAsync<double>("readScroll", ScrollId);
    }

    private void RevealRow(int index)
    {
        var next = GridPipeline.ScrollToReveal(index, _scrollTop, Virtualize);
        if (next == _scrollTop) return;
        _scrollTop = next;
        _scrollToPending = next;
    }

    private double? _scrollToPending;

    // -------------------------------------------------------------------
    // Export
    // -------------------------------------------------------------------

    private IReadOnlyList<DataGridColumn> ExportColumns => _visible.Where(c => c.Exportable).ToList();

    private IReadOnlyList<Entry> ExportEntries
    {
        get
        {
            if (ExportScope != DataGridExportScope.Selected) return _sorted;
            // What the person chose, also when a filter hides some of it (P100-T2).
            return SortRows(_entries.Where(e => IsSelected(e.Id)).ToList());
        }
    }

    /// <summary>One cell for an export: typed values stay typed, everything else is the text the grid shows.</summary>
    private object? ExportCell(DataGridColumn column, DataGridRow row)
    {
        if (column.ExportValue is not null) return column.ExportValue(row);
        var ctx = CellFor(column, row);
        return ctx.Value switch
        {
            null => null,
            double or float or int or long or short or byte or decimal or bool or DateTime or DateOnly => ctx.Value,
            _ => ctx.Formatted,
        };
    }

    private bool HasUtcColumn(DataGridColumn c)
        => c.Type == DataGridCellType.TimeZone && c.ExportUtc && !string.IsNullOrEmpty(c.ReferenceDate) && Labels.ExportUtcHeader is not null;

    private ExportTable BuildExportTable(DataGridExportFormat format)
    {
        var live = (DataGridColumn c) => format == DataGridExportFormat.Xlsx && ExportFormulas && c.Type == DataGridCellType.Formula && c.Source is not null;
        var headers = new List<string>();
        foreach (var c in ExportColumns)
        {
            headers.Add(c.Header);
            if (HasUtcColumn(c)) headers.Add(Labels.ExportUtcHeader!(c.Header));
        }
        var rows = new List<IReadOnlyList<object?>>();
        foreach (var entry in ExportEntries)
        {
            var cells = new List<object?>();
            foreach (var c in ExportColumns)
            {
                var expression = live(c) ? c.Source!(entry.Row) : null;
                cells.Add(expression is string text && text.Length > 0 && c.ErrorOf?.Invoke(entry.Row) is null
                    ? new ExportFormula(text, ExportCell(c, entry.Row))
                    : ExportCell(c, entry.Row));
                if (HasUtcColumn(c)) cells.Add(CellTypes.ZonedUtcTime(CellFor(c, entry.Row).Value, c.ReferenceDate));
            }
            rows.Add(cells);
        }
        return new ExportTable(headers, rows);
    }

    private async Task RunCopyAsync()
    {
        var table = BuildExportTable(DataGridExportFormat.Tsv);
        var text = Encoding.UTF8.GetString(ExportData.ExportBytes(table, DataGridExportFormat.Tsv, ExportFilename)).TrimStart('\uFEFF');
        var copy = new DataGridCopy(text, table.Rows.Count);
        await OnCopy.InvokeAsync(copy);
        if (CopyHandler?.Invoke(copy) == false) return;
        bool ok;
        try
        {
            await JS.InvokeVoidAsync("navigator.clipboard.writeText", text);
            ok = true;
        }
        catch
        {
            ok = false;
        }
        Announce(ok ? Labels.CopyAnnouncement?.Invoke(copy.RowCount) : Labels.CopyFailed);
    }

    private async Task RunExportAsync(DataGridExportFormat format)
    {
        var table = BuildExportTable(format);
        var rows = table.Rows;
        var filename = ExportData.ExportFilename(ExportFilename, format);
        var bytes = ExportData.ExportBytes(table, format, ExportFilename);
        var file = new DataGridExport(format, filename, rows.Count, bytes);
        await OnExport.InvokeAsync(file);
        if (ExportHandler?.Invoke(file) == false) return;
        await DownloadAsync(file);
        Announce(Labels.ExportAnnouncement?.Invoke(format, rows.Count, filename));
    }

    private async Task DownloadAsync(DataGridExport file)
    {
        await Dom.CallVoidAsync("saveFile", file.Filename, file.MimeType, file.Bytes);
    }

    // -------------------------------------------------------------------
    // Cell editing
    // -------------------------------------------------------------------

    private static bool IsEditable(DataGridColumn column) => GridEditing.IsEditable(column);

    private void StartEdit(Entry entry, DataGridColumn column, string? typed = null)
    {
        if (!IsEditable(column) || column.Type == DataGridCellType.Radio || WaitsForSave()) return;
        _saveError = null;
        _editorLeft = _pressed = _leftByPress = false;
        _editing = GridEditing.Begin(entry, column, Locale, typed);
        _caretAtEnd = typed is not null;
        _focusEditorPending = true;
    }

    /// <summary>Whether an edit has to wait for the save under way; says which one it waits for.</summary>
    private bool WaitsForSave()
    {
        if (_saving is not { } at) return false;
        if (_resolved.FirstOrDefault(c => c.Id == at.Column) is { } column) Announce(Labels.SavingEdit?.Invoke(column.Header));
        return true;
    }

    /// <summary>Hands an edit to <see cref="CellEditHandler"/> and waits. Returns false when the save failed: the draft stays, and the cell says so.</summary>
    private async Task<bool> SaveAsync(DataGridCellEdit edit, DataGridColumn column)
    {
        _saveError = null;
        if (CellEditHandler is null) return true;
        _saving = (edit.RowId, edit.ColumnId);
        try
        {
            // An exception thrown before there is a task is a mistake in the code, not a failed save, and is passed on.
            var save = CellEditHandler(edit);
            if (!save.IsCompleted)
            {
                // Cleared first, so the same failure twice is announced twice.
                _statusMessage = Labels.SavingEdit?.Invoke(column.Header) ?? "";
                StateHasChanged();
            }
            try
            {
                await save;
                return true;
            }
            catch (Exception reason)
            {
                RefuseSave(edit, column, (reason as DataGridSaveException)?.Reason);
                return false;
            }
        }
        finally
        {
            _saving = null;
        }
    }

    private void RefuseSave(DataGridCellEdit edit, DataGridColumn column, string? reason)
    {
        var text = reason ?? Labels.SaveFailed?.Invoke(column.Header) ?? "";
        if (_editing is { } current && current.RowId == edit.RowId && current.ColumnId == edit.ColumnId)
            _editing = current with { Error = text.Length > 0 ? text : null, Invalid = true };
        else _saveError = (edit.RowId, edit.ColumnId, text);
        Announce(reason is null ? text : Labels.EditError?.Invoke(column.Header, reason) ?? reason);
    }

    private string? SaveErrorOf(Entry entry, DataGridColumn column)
        => _saveError is { Text.Length: > 0 } failed && failed.Row == entry.Id && failed.Column == column.Id ? failed.Text : null;

    /// <summary>Validate and report one new value for a cell. Returns false (and keeps editing, if the editor is open) when it is refused or could not be saved.</summary>
    private async Task<bool> CommitValueAsync(Entry entry, DataGridColumn column, object? value)
    {
        if (WaitsForSave()) return false;
        var message = column.Validate?.Invoke(value, entry.Row);
        var previous = GridEditing.HeldValue(column, entry.Row);
        var changed = !GridEditing.SameValue(value, previous);
        if (message is not null || GridEditing.IsInvalidEdit(column, value, changed))
        {
            Refuse(column, message);
            return false;
        }
        var edit = new DataGridCellEdit(entry.Id, entry.Row, column.Id, value, previous);
        var record = changed ? new EditRecord(entry.Id, column.Id, GridEditing.Snapshot(value), GridEditing.Snapshot(previous)) : null;
        if (changed && !await SaveAsync(edit, column)) return false;
        _editing = null;
        if (record is not null)
        {
            _history = _history.Record(record);
            await OnCellEdit.InvokeAsync(edit);
            Announce(Labels.EditAnnouncement?.Invoke(column.Header, column.Format is not null ? column.Format(value, entry.Row) : Convert.ToString(value, CultureInfo.InvariantCulture) ?? ""));
        }
        return true;
    }

    // Not saved: the editor stays open, marked invalid, and says why.
    private void Refuse(DataGridColumn column, string? message)
    {
        var text = message ?? Labels.InvalidValue?.Invoke(column.Header, TypeName(column) ?? "") ?? "";
        if (_editing is not null) _editing = _editing with { Error = text.Length > 0 ? text : null, Invalid = true };
        Announce(Labels.EditError?.Invoke(column.Header, text));
    }

    private object? RadioKey(Entry entry, DataGridColumn column)
        => _rejectedRadio is { } rejected && rejected.Row == entry.Id && rejected.Column == column.Id ? rejected.Key : null;

    private async Task ChooseRadioAsync(Entry entry, DataGridColumn column, string option, int row, int col)
    {
        var commit = CommitValueAsync(entry, column, option);
        if (!commit.IsCompleted)
        {
            // Until the save has succeeded the choice is still the old one.
            PutRadioBack();
            StateHasChanged();
        }
        if (!await commit) PutRadioBack();

        // The browser toggled the group before change. Recreate the inputs so
        // Blazor writes the unchanged checked values back to the DOM.
        void PutRadioBack()
        {
            _rejectedRadio = (entry.Id, column.Id, new object());
            _focusRadioCell = CellId(row, col);
        }
    }

    private void OnRadioKeyDown(KeyboardEventArgs args, int row, int col)
    {
        if (args.Key == "Escape" && IsGrid) MoveFocus(row, col);
    }

    private Task CommitEditAsync() => CommitEditAsync(null, null);

    private async Task CommitEditAsync(object? session, object? choice)
    {
        var current = _editing;
        if (current is null || (session is not null && session != current.Session)) return;
        var entry = _entries.FirstOrDefault(e => e.Id == current.RowId);
        var column = _resolved.FirstOrDefault(c => c.Id == current.ColumnId);
        if (entry is null || column is null)
        {
            _editing = null;
            return;
        }
        if (!IsEditable(column))
        {
            CancelEdit();
            return;
        }
        if (!GridEditing.SameValue(current.Original, GridEditing.HeldValue(column, entry.Row)))
        {
            CancelEdit(conflict: true);
            return;
        }
        // A half-filled number or date reaches .NET as blank; only the page knows.
        if (session is null && current.Draft.Length == 0 && column.Editor is DataGridEditor.Number or DataGridEditor.Date or DataGridEditor.Time or DataGridEditor.TimeZone)
        {
            var half = await Dom.CallAsync<bool>("isHalfFilled", EditorId);
            if (half && _editing?.Session == current.Session) Refuse(column, null);
            if (half || _editing?.Session != current.Session) return;
        }
        var value = session is null ? GridEditing.ParseDraft(column, entry.Row, current) : choice;
        if (await CommitValueAsync(entry, column, value)) FocusAfterEdit();
    }

    /// <summary>
    /// Enter and Escape give the focus to the cell. A person who has left the editor keeps it where they went, unless another
    /// window took it: then the cell has it on the way back.
    /// </summary>
    private void FocusAfterEdit()
    {
        if (_editorLeft) _focusIfAway = true;
        else _focusPending = true;
    }

    private Task OnEditorBlurAsync()
    {
        _editorLeft = true;
        _bodyHasFocus = false; // if it only moved to a cell, that cell's own focusin follows
        _leftByPress = _pressed;
        return _leftByPress ? Task.CompletedTask : CommitEditAsync();
    }

    /// <summary>
    /// The root listens for presses only while an editor is open, and not where the consumer has a handler for one of these events
    /// there, which replaces the component's.
    /// </summary>
    private bool SeesPresses => _editing is not null
        && (AdditionalAttributes is null || !AdditionalAttributes.Keys.Any(name => PressEvents.Contains(name, StringComparer.OrdinalIgnoreCase)));

    private EventCallback OnPress => SeesPresses ? EventCallback.Factory.Create(this, () => { _pressed = true; }) : default;
    private EventCallback OnPressEnd => SeesPresses ? EventCallback.Factory.Create(this, EndPressAsync) : default;

    /// <summary>The press is over, by a release, a drag, a context menu or the pointer going elsewhere: a commit that waited is due.</summary>
    private Task EndPressAsync()
    {
        var due = _leftByPress;
        _pressed = _leftByPress = false;
        return due ? CommitEditAsync() : Task.CompletedTask;
    }

    private DataGridPersonEditorContext PersonEditorContext(object? value, object session)
        => new(value, choice => _ = InvokeAsync(async () =>
        {
            await CommitEditAsync(session, choice);
            StateHasChanged();
        }), () => _ = InvokeAsync(() =>
        {
            if (_editing?.Session != session) return;
            CancelEdit();
            StateHasChanged();
        }));

    private void CancelEdit(bool conflict = false)
    {
        var current = _editing;
        // A save under way cannot be called back, so its editor waits for the answer.
        if (current is null || WaitsForSave()) return;
        _editing = null;
        var column = _resolved.FirstOrDefault(c => c.Id == current.ColumnId);
        if (column is not null)
            Announce((conflict ? Labels.EditConflict?.Invoke(column.Header) : null)
                ?? Labels.EditCancelAnnouncement?.Invoke(column.Header));
        FocusAfterEdit();
    }

    private async Task OnEditorKeyDownAsync(KeyboardEventArgs args)
    {
        // An input method reports its composing keys as "Process": Enter picks a candidate and Escape cancels
        // the composition, so neither commits nor cancels the edit.
        if (args.Key == "Process") return;
        if (args.Key == "Enter") await CommitEditAsync();
        else if (args.Key == "Escape") CancelEdit();
    }

    private void SetDraft(string draft)
    {
        if (_editing is not null) _editing = _editing with { Draft = draft, Error = null, Invalid = false };
    }

    private void SetZone(string zone)
    {
        if (_editing is not null) _editing = _editing with { Zone = zone, Error = null, Invalid = false };
    }

    private bool IsEditingCell(Entry entry, DataGridColumn column) => _editing is { } e && e.RowId == entry.Id && e.ColumnId == column.Id;

    private string EditorId => $"{_gridId}-editor";

    // -------------------------------------------------------------------
    // Files
    // -------------------------------------------------------------------

    private async Task OnFilesChosenAsync(Entry entry, DataGridColumn column, InputFileChangeEventArgs args)
    {
        var files = args.GetMultipleFiles(int.MaxValue).ToList();
        if (!column.Multiple && files.Count > 1) files = files.Take(1).ToList();
        if (files.Count > 0) await OnFilesSelected.InvokeAsync(new DataGridFilesSelected(entry.Id, entry.Row, column.Id, files));
    }

    // -------------------------------------------------------------------
    // Roving-tabindex grid keyboard navigation (WAI-ARIA APG Grid pattern)
    // -------------------------------------------------------------------

    private void MoveFocus(int row, int col)
    {
        _focusedRow = Math.Min(Math.Max(row, -1), _pageEntries.Count - 1);
        _focusedRowId = _focusedRow >= 0 ? _pageEntries[_focusedRow].Id : null;
        _focusedCol = Math.Min(Math.Max(col, 0), LastCol);
        RevealRow(_focusedRow);
        // Deferred to OnAfterRenderAsync: the focus call must run AFTER the render that flips tabindex to "0" on
        // the new cell has been flushed to the client.
        _focusPending = true;
    }

    /// <summary>
    /// The row is found by its record: Blazor gives the focus back to an open editor as it moves that editor's row, and the event
    /// still comes from the cell as it was drawn before the move.
    /// </summary>
    private void OnCellFocusIn(string id, int col)
    {
        var row = GridState.IndexOf(_pageEntries, id);
        if (row >= 0) OnCellFocusIn(row, col);
    }

    /// <summary>The cursor follows focus however it arrives — a click, or a consumer's own focus().</summary>
    private void OnCellFocusIn(int row, int col)
    {
        _focusedRow = row;
        _focusedRowId = row >= 0 && row < _pageEntries.Count ? _pageEntries[row].Id : null;
        _focusedCol = col;
        _bodyHasFocus = row >= 0;
    }

    /// <summary>Focus has left a body cell; if it only moved to another, that cell's own focusin follows.</summary>
    private void OnCellFocusOut() => _bodyHasFocus = false;

    private async Task ActivateFocusedCellAsync()
    {
        if (ActiveCol == 0 && HasSelection)
        {
            if (ActiveRow == -1)
            {
                if (SelectionMode == DataGridSelectionMode.Multiple) await ToggleSelectAllAsync();
            }
            else await ToggleRowAsync(SliceStart + ActiveRow);
            return;
        }
        var column = _visible.ElementAtOrDefault(ActiveCol - ColOffset);
        if (column is null) return;
        if (ActiveRow == -1) await ToggleSortAsync(column);
    }

    private async Task OnGridKeyDownAsync(KeyboardEventArgs args)
    {
        // The grid's own editor owns its keys while it is open.
        if (_editing is not null) return;
        var ctrlOrMeta = args.CtrlKey || args.MetaKey;
        var logical = GridMotion.LogicalKey(args.Key, Rtl);
        if (EditHistory.KeyAction(args.Key, args.CtrlKey, args.MetaKey, args.ShiftKey, args.AltKey) is { } historyAction)
        {
            await StepHistoryAsync(historyAction);
            return;
        }
        if (args.AltKey && ActiveRow == -1 && (logical == "ArrowRight" || logical == "ArrowLeft"))
        {
            var column = _visible.ElementAtOrDefault(ActiveCol - ColOffset);
            if (column is { Movable: true })
            {
                var delta = logical == "ArrowRight" ? 1 : -1;
                if (await MoveColumnAsync(column.Id, ActiveCol - ColOffset + delta)) MoveFocus(-1, ActiveCol + delta);
                else Announce(Labels.ColumnMoveBlocked?.Invoke(column.Header));
                return;
            }
        }
        // EditOnType (P80-T3): a printable key opens the editor with that key as the draft; a key an input method is
        // composing opens it empty, so the composition lands in the field. Type-ahead is off for such a column.
        if (ActiveRow >= 0)
        {
            var composing = args.IsComposing || args.Key == "Process";
            var (entry, column) = CurrentCell();
            if (entry is not null && column is not null && GridEditing.OpensOnType(column)
                && (composing || (!args.AltKey && Typeahead.IsKey(args.Key, args.CtrlKey, args.AltKey, args.MetaKey))))
            {
                StartEdit(entry, column, composing ? "" : args.Key);
                return;
            }
        }
        // Type-ahead: letters typed in quick succession move to the next row whose first cell starts with them.
        if (ActiveRow >= 0 && !args.AltKey && Typeahead.IsKey(args.Key, args.CtrlKey, args.AltKey, args.MetaKey))
        {
            var state = Typeahead.Next(_typeahead, args.Key, Environment.TickCount64);
            var hit = Typeahead.FindMatch(_pageEntries.Select(RowLabelOf).ToList(), ActiveRow, state.Prefix);
            if (hit != -1)
            {
                _typeahead = state;
                MoveFocus(hit, ActiveCol);
                return;
            }
        }
        var pageStep = Virtualize is { } vz ? Math.Max(1, vz.Height / Math.Max(1, vz.RowHeight)) : 10;
        if (GridMotion.Move(args.Key, ctrlOrMeta, new GridPosition(ActiveRow, ActiveCol), new GridNavigation(-1, _pageEntries.Count - 1, LastCol, pageStep, Rtl: Rtl)) is { } moved)
        {
            MoveFocus(moved.Row, moved.Col);
            return;
        }
        switch (args.Key)
        {
            case "F2":
                {
                    var (entry, column) = CurrentCell();
                    if (entry is not null && column is not null && IsEditable(column)) StartEdit(entry, column);
                    break;
                }
            case "Enter":
            case " ":
                {
                    var (entry, column) = CurrentCell();
                    if (entry is not null && column is { Type: DataGridCellType.Radio, Editable: true })
                    {
                        _focusRadioCell = CellId(ActiveRow, ActiveCol);
                        break;
                    }
                    if (args.Key == "Enter" && entry is not null && column is not null && IsEditable(column))
                    {
                        StartEdit(entry, column);
                        break;
                    }
                    if (args.Key == "Enter" && entry is not null && ActiveRow >= 0 && OnRowActivate.HasDelegate)
                    {
                        await OnRowActivate.InvokeAsync((entry.Row, entry.Id));
                        break;
                    }
                    await ActivateFocusedCellAsync();
                    break;
                }
        }
    }

    /// <summary>Put an earlier cell value back (or re-apply one), reported through <c>OnCellEdit</c> like any edit: the consumer owns the data.</summary>
    private async Task StepHistoryAsync(string action)
    {
        if (WaitsForSave()) return;
        var step = action == "undo" ? _history.UndoStep() : _history.RedoStep();
        if (step.Record is not { } record) return;
        var entry = _entries.FirstOrDefault(e => e.Id == record.OwnerId);
        var column = _resolved.FirstOrDefault(c => c.Id == record.FieldId);
        // Never over a later change (P80-T2): the cell must still hold what the step left, and its column still be editable
        // (P98-T5), or the step is dropped from both stacks.
        if (entry is not null && column is not null
            && !(IsEditable(column) && GridEditing.SameValue(GridEditing.HeldValue(column, entry.Row), action == "undo" ? record.Value : record.Previous)))
        {
            _history = action == "undo" ? _history with { Undo = step.History.Undo } : _history with { Redo = step.History.Redo };
            Announce(Labels.UndoSkipped?.Invoke(column.Header));
            return;
        }
        if (entry is null || column is null)
        {
            _history = step.History;
            return;
        }
        var restored = GridEditing.Snapshot(action == "undo" ? record.Previous : record.Value);
        var replaced = GridEditing.Snapshot(action == "undo" ? record.Value : record.Previous);
        var edit = new DataGridCellEdit(entry.Id, entry.Row, column.Id, restored, replaced);
        // A step whose save failed is still there to try again.
        if (!await SaveAsync(edit, column)) return;
        _history = step.History;
        await OnCellEdit.InvokeAsync(edit);
        var text = column.Format is not null ? column.Format(restored, entry.Row) : Convert.ToString(restored, CultureInfo.InvariantCulture) ?? "";
        Announce((action == "undo" ? Labels.UndoAnnouncement : Labels.RedoAnnouncement)?.Invoke(column.Header, text));
        _focusPending = true;
    }

    private (Entry? Entry, DataGridColumn? Column) CurrentCell()
    {
        var entry = ActiveRow >= 0 ? _pageEntries.ElementAtOrDefault(ActiveRow) : null;
        var column = _visible.ElementAtOrDefault(ActiveCol - ColOffset);
        return (entry, column);
    }

    private async Task OnCellDoubleClickAsync(Entry entry, DataGridColumn column)
    {
        if (IsEditable(column)) StartEdit(entry, column);
        await Task.CompletedTask;
    }

    private async Task OnRowClickAsync(Entry entry)
    {
        if (OnRowActivate.HasDelegate) await OnRowActivate.InvokeAsync((entry.Row, entry.Id));
    }

    // -------------------------------------------------------------------
    // Persistence (view state only: widths, hidden columns, sort — never rows/selection)
    // -------------------------------------------------------------------

    private async Task RestoreAsync()
    {
        if (StorageKey == _restoredKey) return;
        _restoredKey = StorageKey;
        if (string.IsNullOrEmpty(StorageKey)) return;
        var key = StorageKey;
        _reading = true;
        _sortChosen = _orderChosen = false;
        _widthsChosen.Clear();
        _visibilityChosen.Clear();
        try
        {
            var raw = await Dom.CallAsync<string?>("readStorage", key);
            if (key != _restoredKey) return; // another key has been asked for since; its own read restores it
            // Checked entry by entry (P80-T5): one bad entry no longer costs the whole saved view.
            var hidable = Columns.Count == 0 ? null : Columns.Where(c => c.Hidable && Labels.ColumnVisibility is not null).Select(c => c.Id).ToList();
            var (saved, report) = DataGridViewStates.Check(raw, Columns.Select(c => c.Id).ToList(), hidable, StorageUpgrade);
            if (report is not null) await OnViewRestore.InvokeAsync(report);
            if (key != _restoredKey) return; // or while the handler ran
            if (saved is not null)
            {
                foreach (var id in _columnWidths.Keys.Where(id => !_widthsChosen.Contains(id)).ToList()) _columnWidths.Remove(id);
                foreach (var (k, v) in saved.ColumnWidths) if (!_widthsChosen.Contains(k)) _columnWidths[k] = v;
                if (saved.HiddenColumnIds is not null)
                {
                    _hiddenColumnIds.RemoveWhere(id => !_visibilityChosen.Contains(id));
                    foreach (var id in saved.HiddenColumnIds) if (!_visibilityChosen.Contains(id)) _hiddenColumnIds.Add(id);
                }
                if (saved.ColumnOrder is not null && !_orderChosen) ColumnOrder = saved.ColumnOrder;
                var sorted = saved.Sort is not null && !_sortChosen;
                if (sorted) Sort = saved.Sort!;
                Recompute();
                StateHasChanged();
                if (sorted) await SortChanged.InvokeAsync(Sort); // last: nothing of this view is applied after the app's code
            }
        }
        finally
        {
            if (key == _restoredKey) _reading = false;
        }
        await PersistAsync(); // which writes nothing while a newer key is still being read
    }

    // The script ignores a full or blocked storage itself, so nothing is caught here: ScriptModule ignores only a missing page,
    // and any other failure reaches the app (P108-T14).
    private async Task PersistAsync()
    {
        if (_reading || string.IsNullOrEmpty(StorageKey) || StorageKey != _restoredKey) return;
        var snapshot = JsonSerializer.Serialize(new
        {
            version = DataGridViewStates.Version,
            columnWidths = _columnWidths,
            hiddenColumnIds = _hiddenColumnIds.ToList(),
            sort = new { columnId = Sort.ColumnId, direction = Sort.Direction.ToString().ToLowerInvariant() },
            columnOrder = ColumnOrder,
        });
        await Dom.CallVoidAsync("writeStorage", StorageKey, snapshot);
    }

    // -------------------------------------------------------------------
    // Lifecycle — focus moves are deferred to after render.
    // -------------------------------------------------------------------

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await RestoreAsync();
        if (_pending != _reportedPending)
        {
            _reportedPending = _pending;
            await OnPendingRows.InvokeAsync(_pending);
        }
        if (_scrollToPending is { } scrollTo)
        {
            _scrollToPending = null;
            await Dom.CallVoidAsync("setScroll", ScrollId, scrollTo);
        }
        if (_focusEditorPending)
        {
            _focusEditorPending = false;
            var caretAtEnd = _caretAtEnd;
            _caretAtEnd = false;
            await Dom.CallVoidAsync("focusEditor", EditorId, caretAtEnd);
        }
        else if (_focusRadioCell is { } radioCell)
        {
            _focusRadioCell = null;
            await Dom.CallVoidAsync("focusRadio", radioCell);
        }
        else if (_focusPending)
        {
            _focusPending = false;
            await Dom.CallVoidAsync("focusOn", CellId(ActiveRow, ActiveCol));
        }
        else if (_focusIfAway)
        {
            await Dom.CallVoidAsync("focusIfAway", CellId(ActiveRow, ActiveCol));
        }
        _focusIfAway = false;
        if (_indeterminateDirty && SelectionMode == DataGridSelectionMode.Multiple)
        {
            _indeterminateDirty = false;
            await Dom.CallVoidAsync("setIndeterminate", _gridId + "-select-all", _selectionCoverage.Mixed);
        }
    }

    // -------------------------------------------------------------------
    // Markup helpers
    // -------------------------------------------------------------------

    private string RowLabelOf(Entry entry) => _visible.Count > 0 ? CellFor(_visible[0], entry.Row).Formatted : entry.Id;

    private IReadOnlyList<DataGridPerson> ShownPeople(DataGridColumn column, object? value)
    {
        var people = CellTypes.PeopleOf(value);
        return column.MaxPeople is { } max ? people.Take(Math.Max(0, max)).ToList() : people;
    }

    private static IReadOnlyList<string> GroupsOf(DataGridColumn column)
        => (column.Options ?? Array.Empty<DataGridOption>()).Where(o => o.Group is not null).Select(o => o.Group!).Distinct().ToList();

    /// <summary>The attributes a body cell gets beyond the headless element's own.</summary>
    private Dictionary<string, object> CellAttributes(DataGridColumn column, DataGridCellContext ctx, int row, int colIndex, Entry entry)
    {
        var attrs = new Dictionary<string, object>
        {
            ["id"] = CellId(row, ColOffset + colIndex),
            ["data-row"] = row,
            ["data-col"] = ColOffset + colIndex,
        };
        if (AlignName(column) is { } align) attrs["data-align"] = align;
        if (TypeName(column) is { } type) attrs["data-cell-type"] = type;
        if (PinnedName(column) is { } pinned) attrs["data-pinned"] = pinned;
        if (column.ErrorOf?.Invoke(ctx.Row) is not null) attrs["data-error"] = "";
        if (IsMissing(ctx.Value) && column.Type is not (DataGridCellType.Rollup or DataGridCellType.Formula or DataGridCellType.File or DataGridCellType.Person)) attrs["data-empty"] = "";
        if (CellStyle(column) is { } style) attrs["style"] = style;
        // A plain table (table mode) has no roving tab stop: null removes DataTableTD's own tabindex, as Svelte's
        // { tabindex: undefined } does.
        attrs["tabindex"] = IsGrid ? (ActiveRow == row && ActiveCol == ColOffset + colIndex ? "0" : "-1") : null!;
        if (column.RowHeader)
        {
            attrs["scope"] = "row";
            attrs["role"] = "rowheader";
        }
        else
        {
            attrs["role"] = IsGrid ? "gridcell" : "cell";
            if (IsEditable(column)) attrs["data-editable"] = "";
            if (column.Type == DataGridCellType.Rollup)
            {
                attrs["data-readonly"] = "";
                attrs["aria-readonly"] = "true";
            }
            if (IsEditingCell(entry, column)) attrs["data-editing"] = "";
            if (_saving is { } saving && saving.Row == entry.Id && saving.Column == column.Id) attrs["aria-busy"] = "true";
        }
        var extra = column.CellAttrs?.Invoke(ctx);
        if (extra is not null) foreach (var (k, v) in extra) attrs[k] = v;
        return attrs;
    }
}

/// <summary>What an export holds.</summary>
public enum DataGridExportScope
{
    /// <summary>Every row the filter leaves, in the current sort (not just the shown page).</summary>
    View,
    /// <summary>Every selected row and no other, also those the filter hides, in the current sort.</summary>
    Selected,
}

/// <summary>Who filters, sorts and pages the rows (§8.180).</summary>
public enum DataGridProcessing
{
    /// <summary>The grid, over every row in <c>Rows</c>.</summary>
    Client,
    /// <summary>The application's server; the grid shows <c>Rows</c> as given.</summary>
    Server,
}

/// <summary>What the select-all checkbox covers.</summary>
public enum DataGridSelectAllScope
{
    /// <summary>Every row the filter leaves, on every page.</summary>
    All,
    /// <summary>The rows on this page.</summary>
    Page,
}
