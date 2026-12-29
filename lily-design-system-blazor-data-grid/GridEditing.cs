// P12-T11. Drafts and value checks for the Blazor grid. The component owns focus, saves and announcements.
using System.Globalization;
using Entry = LilyDesignSystem.Blazor.Helpers.GridPipeline.Entry;

namespace LilyDesignSystem.Blazor.Helpers;

internal static class GridEditing
{
    /// <summary>The cell the person is editing.</summary>
    internal sealed record Editing(string RowId, string ColumnId, string Draft, string? Zone = null,
        string? Error = null, bool Invalid = false, string? Locale = null, object? Original = null)
    {
        public string InitialDraft { get; } = Draft;
        public object Session { get; } = new();
    }

    // Person records are immutable, but a consumer can change the collection while a lookup or save is pending.
    internal static object? Snapshot(object? value) => value switch
    {
        List<DataGridPerson> people => people.ToList(),
        IEnumerable<DataGridPerson> people => people.ToArray(),
        _ => value,
    };

    /// <summary>The value the row holds: a formula column holds its expression, not the result the cell shows.</summary>
    internal static object? HeldValue(DataGridColumn column, DataGridRow row)
        => column.Type == DataGridCellType.Formula && column.Source is not null ? column.Source(row) : CellTypes.Raw(column, row);

    /// <summary>A cell the person can edit through the grid's edit model (not a rollup, a file cell with its own widgets, or a person cell with no editor).</summary>
    internal static bool IsEditable(DataGridColumn column)
    {
        if (!column.Editable) return false;
        if (column.Type is DataGridCellType.Rollup or DataGridCellType.File) return false;
        if (column.Type == DataGridCellType.Person && column.PersonEditor is null) return false;
        return true;
    }

    /// <summary><c>EditOnType</c> (P80-T3): an editable column whose editor is the plain text field.</summary>
    internal static bool OpensOnType(DataGridColumn column)
        => column.EditOnType && IsEditable(column)
            && column.Editor is DataGridEditor.Default or DataGridEditor.Text
            && column.Type is DataGridCellType.None or DataGridCellType.Text;

    internal static Editing Begin(Entry entry, DataGridColumn column, string? locale, string? typed = null)
    {
        // A formula's editor shows the expression the row holds, not the result.
        var raw = HeldValue(column, entry.Row);
        if (column.Type == DataGridCellType.TimeZone)
        {
            var zoned = raw as DataGridZonedTime;
            return new Editing(entry.Id, column.Id, zoned?.Time ?? "", zoned?.TimeZone ?? column.TimeZones?.FirstOrDefault(option => !option.Disabled)?.Id ?? "", Original: Snapshot(raw));
        }
        else
        {
            var numberLocale = column.Locale ?? locale;
            var text = column.Type == DataGridCellType.Link ? CellTypes.LinkParts(raw)?.Href ?? ""
                : raw is null ? ""
                : column.Editor == DataGridEditor.Date && CellTypes.CivilDateOf(raw) is { } day
                    ? day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)
                // P80-T1: a number in a locale starts with the locale's decimal sign, so it reads back as it was.
                : column.Editor == DataGridEditor.Number && !string.IsNullOrEmpty(numberLocale) && raw is double or float or decimal or int or long or short
                    ? CellTypes.NumberDraft(raw, numberLocale)
                : Convert.ToString(raw, CultureInfo.InvariantCulture) ?? "";
            return new Editing(entry.Id, column.Id, typed ?? text, Locale: numberLocale, Original: Snapshot(raw));
        }
    }

    internal static object? ParseDraft(DataGridColumn column, DataGridRow row, Editing edit)
    {
        var draft = edit.Draft;
        if (column.Parse is not null) return column.Parse(draft, row);
        // A native time input can add or omit zero seconds without changing the time.
        if ((column.Type == DataGridCellType.TimeZone || column.Editor == DataGridEditor.Time)
            && CellTypes.IsCivilTime(draft) && CellTypes.IsCivilTime(edit.InitialDraft)
            && (draft == edit.InitialDraft + ":00" || edit.InitialDraft == draft + ":00"))
            draft = edit.InitialDraft;
        if (column.Type == DataGridCellType.TimeZone) return draft.Length == 0 ? null : new DataGridZonedTime(draft, edit.Zone ?? "");
        var editor = column.Editor;
        if (editor == DataGridEditor.Number)
        {
            if (draft.Trim().Length == 0) return null;
            // A single's shortest decimal string can denote a different double. Keep the stored
            // number and its precision when the editor still contains the original text.
            if (draft == edit.InitialDraft && CellTypes.AsNumber(edit.Original) is not null) return edit.Original;
            return CellTypes.ParseLocaleNumber(draft, edit.Locale);
        }
        // A native date field carries only a calendar day. Keep any stored time and kind on an unchanged day.
        if (editor == DataGridEditor.Date && draft == edit.InitialDraft && edit.Original is DateOnly or DateTime)
            return edit.Original;
        if (editor is DataGridEditor.Date or DataGridEditor.Time or DataGridEditor.Select) return draft.Length == 0 ? null : draft;
        return draft;
    }

    /// <summary>Compare the held values for edits, pending drafts and history steps.</summary>
    internal static bool SameValue(object? a, object? b)
    {
        if (a is null || b is null) return a is null && b is null;
        // Adjacent long and decimal values can round to the same double. An edit, conflict
        // check or undo must compare the original numbers before accepting that match.
        if (CellTypes.AsNumber(a) is { } x && CellTypes.AsNumber(b) is { } y)
        {
            if (a is not (float or double) && b is not (float or double))
                return Convert.ToDecimal(a, CultureInfo.InvariantCulture) == Convert.ToDecimal(b, CultureInfo.InvariantCulture);
            if (x != y) return false;
            if (a is float or double && b is float or double) return true;
            var exact = Convert.ToDecimal(a is float or double ? b : a, CultureInfo.InvariantCulture);
            // The equal double is within the range of the exact operand, hence fits Int128.
            if (double.IsInteger(x)) return decimal.IsInteger(exact) && (Int128)x == (Int128)exact;
            // Match the shortest round-trip text the number editor displays (for example 0.1).
            return decimal.TryParse(x.ToString("R", CultureInfo.InvariantCulture), NumberStyles.Float, CultureInfo.InvariantCulture, out var displayed)
                && displayed == exact;
        }
        if (a is IEnumerable<DataGridPerson> first && b is IEnumerable<DataGridPerson> second)
            return first.SequenceEqual(second);
        return Equals(a, b);
    }

    internal static bool IsInvalidEdit(DataGridColumn column, object? value, bool changed)
    {
        var unavailable = changed && (column.Type switch
        {
            DataGridCellType.Select or DataGridCellType.Radio => column.Options?.Any(o => o.Id == value as string && o.Disabled) == true,
            DataGridCellType.TimeZone when value is DataGridZonedTime zoned && column.TimeZones is { } zones
                => !zones.Any(o => o.Id == zoned.TimeZone && !o.Disabled),
            _ => false,
        });
        var invalidType = CellTypes.IsInvalidForType(column, value)
            || (column.Editor == DataGridEditor.Number && column.Parse is null && value is double number && !double.IsFinite(number));
        return unavailable || invalidType;
    }
}
