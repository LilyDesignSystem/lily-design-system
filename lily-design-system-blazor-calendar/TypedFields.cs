// Typed fields for the kanban board, Gantt chart and calendar: a field is a DataGridColumn read from a record's
// Values, so a Type fills in display, edit and export defaults exactly as it does in the data grid (see CellTypes.cs
// in LilyDesignSystem.Blazor.DataGrid). These are the framework-free pieces (resolve, read, format, draft, parse,
// validate, export); each component adds only its own markup and state. Plain data, no English, no default locale:
// with no Locale a value shows as stored.
//
// Ported from the canonical Svelte package's typed-fields.ts.

using System.Globalization;
using System.Text.Json;
using Microsoft.JSInterop;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>What committing a draft does: refused as invalid for the field's type, or accepted.</summary>
internal sealed record FieldEditOutcome(bool Invalid, object? Value = null, object? Previous = null, bool Changed = false, string Text = "", string? Message = null);

/// <summary>
/// The save under way and the last one that failed, for an edit handler that returns a task (tasks.md P89-T1b). One at a time, so
/// its answer always has a field to go back to. As in the data grid (its spec §8.170 to §8.173).
/// </summary>
internal sealed class FieldSaves
{
    /// <summary>The record and field being saved, or null.</summary>
    internal (string Owner, string Field)? Saving { get; private set; }

    /// <summary>A failure to show beside a field whose editor is not open: an undo or redo.</summary>
    internal (string Owner, string Field, string Text)? Failed { get; set; }

    /// <summary>The person moved on during a save, so the focus is not brought back.</summary>
    internal bool EditorLeft { get; set; }

    internal bool IsSaving(string owner, string field) => Saving == (owner, field);

    internal string? FailureOf(string owner, string field)
        => Failed is { Text.Length: > 0 } failed && failed.Owner == owner && failed.Field == field ? failed.Text : null;

    // New data can draw the editor anew in another place: the browser drops the focus, and Chromium sends a blur as the old element
    // goes, which must not commit a half-typed value. A blur is held until the browser has said where the focus is.
    private int _keeping;
    private bool _keepPending;
    private bool _blurHeld;

    /// <summary>Called when parameters arrive: an open editor that the person is in keeps the focus through the next render.</summary>
    internal void KeepEditor(bool open)
    {
        if (!open || EditorLeft || _keepPending) return;
        _keepPending = true;
        _keeping++;
    }

    /// <summary>Whether a blur has to wait, because the render under way may have caused it.</summary>
    internal bool HoldsBlur()
    {
        if (_keeping == 0) return false;
        _blurHeld = true;
        return true;
    }

    /// <summary>After a render: puts a dropped focus back in the editor. Returns whether the held blur was real, so its commit is due.</summary>
    internal async Task<bool> EditorLeftAfterRenderAsync(IJSRuntime js, string editorId)
    {
        if (!_keepPending) return false;
        _keepPending = false;
        var inEditor = false;
        try
        {
            inEditor = await js.InvokeAsync<bool>("eval", $"(function(){{var d=document,e=d.getElementById({JsonSerializer.Serialize(editorId)}),a=d.activeElement;if(e&&(!a||a===d.body))e.focus({{preventScroll:true}});return !!e&&d.activeElement===e;}})()");
        }
        catch
        {
            // ignore prerender / interop failure
        }
        _keeping--;
        if (_keeping > 0) return false;
        var left = _blurHeld && !inEditor;
        _blurHeld = false;
        return left;
    }

    // A mouse or finger leaves the editor as it presses another control, before that control's click has come. Closing the editor then
    // would move the control from under the pointer, and the click would be lost (tasks.md P89-T1e). So the commit waits for the
    // release: the browser sends the click straight after it, before anything is drawn again.
    private static readonly string[] PressEvents = { "onmousedown", "onmouseup", "onmouseleave", "ondragstart", "oncontextmenu" };
    private bool _pressed;
    private bool _leftByPress;

    /// <summary>Whether the root element is free to listen for presses: a consumer's own handler there replaces the component's.</summary>
    internal static bool CanSeePresses(IReadOnlyDictionary<string, object>? attributes)
        => attributes is null || !attributes.Keys.Any(name => PressEvents.Contains(name, StringComparer.OrdinalIgnoreCase));

    /// <summary>An editor opened: nothing is left over from the one before.</summary>
    internal void EditorOpened()
    {
        Failed = null;
        EditorLeft = _pressed = _leftByPress = false;
    }

    internal void PressStarted() => _pressed = true;

    /// <summary>The person left the editor. Returns whether the commit has to wait, because a press is why.</summary>
    internal bool WaitsForRelease()
    {
        EditorLeft = true;
        return _leftByPress = _pressed;
    }

    /// <summary>The press is over, by a release, a drag, a context menu or the pointer going elsewhere. Returns whether a commit is due.</summary>
    internal bool PressEnded()
    {
        var due = _leftByPress;
        _pressed = _leftByPress = false;
        return due;
    }

    /// <summary>
    /// Runs <paramref name="save"/> and waits; <paramref name="waiting"/> is called when it does not end at once. Returns whether it
    /// succeeded, and the reason to show when the handler gave one in a <see cref="DataGridSaveException"/>.
    /// </summary>
    internal async Task<(bool Saved, string? Reason)> RunAsync(string owner, string field, Func<Task>? save, Action waiting)
    {
        Failed = null;
        if (save is null) return (true, null);
        Saving = (owner, field);
        try
        {
            // An exception thrown before there is a task is a mistake in the code, not a failed save, and is passed on.
            var task = save();
            if (!task.IsCompleted) waiting();
            try
            {
                await task;
                return (true, null);
            }
            catch (Exception reason)
            {
                return (false, (reason as DataGridSaveException)?.Reason);
            }
        }
        finally
        {
            Saving = null;
        }
    }
}

internal static class TypedFields
{
    private static readonly HashSet<DataGridCellType> EditableTypes = new()
    {
        DataGridCellType.None, DataGridCellType.Text, DataGridCellType.Number, DataGridCellType.Link,
        DataGridCellType.Date, DataGridCellType.Time, DataGridCellType.Select, DataGridCellType.Radio,
    };

    /// <summary>The fields with type defaults (format, compare, export value) resolved. Call once per <c>Fields</c> / <c>Locale</c> change, never per record or keystroke.</summary>
    internal static IReadOnlyList<DataGridColumn> Resolve(IReadOnlyList<DataGridColumn>? fields, string? locale)
        => (fields ?? Array.Empty<DataGridColumn>()).Select(f => CellTypes.Resolve(f, locale, Array.Empty<DataGridRow>())).ToList();

    /// <summary>Whether the field's type has an editor here and the field opted in (the host still decides whether editing is on).</summary>
    internal static bool IsEditable(DataGridColumn f) => f.Editable && EditableTypes.Contains(f.Type);

    /// <summary>The editor control: text, number, date, time, or select (a radio field edits through a select).</summary>
    internal static DataGridEditor EditorOf(DataGridColumn f)
    {
        if (f.Editor != DataGridEditor.Default) return f.Editor == DataGridEditor.Radio ? DataGridEditor.Select : f.Editor;
        return f.Type switch
        {
            DataGridCellType.Number => DataGridEditor.Number,
            DataGridCellType.Date => DataGridEditor.Date,
            DataGridCellType.Time => DataGridEditor.Time,
            DataGridCellType.Select or DataGridCellType.Radio => DataGridEditor.Select,
            _ => DataGridEditor.Text,
        };
    }

    internal static object? Value(DataGridColumn f, DataGridRow? values)
    {
        var row = values ?? new DataGridRow();
        if (f.Accessor is not null) return f.Accessor(row);
        return row.TryGetValue(f.Id, out var v) ? v : null;
    }

    private static string Invariant(object value) => value switch
    {
        double d => d.ToString("R", CultureInfo.InvariantCulture),
        float x => x.ToString("R", CultureInfo.InvariantCulture),
        IFormattable fmt => fmt.ToString(null, CultureInfo.InvariantCulture),
        _ => value.ToString() ?? "",
    };

    /// <summary>The text a value shows as; empty when there is no value.</summary>
    internal static string Text(DataGridColumn f, DataGridRow? values) => Shown(f, Value(f, values), values ?? new DataGridRow());

    /// <summary>The text <paramref name="value"/> will show as once it is the field's value in <paramref name="values"/>: an option's label, a price with its currency.</summary>
    internal static string TextOf(DataGridColumn f, object? value, DataGridRow? values)
        => Shown(f, value, new DataGridRow(values ?? new DataGridRow()) { [f.Id] = value });

    private static string Shown(DataGridColumn f, object? value, DataGridRow values)
    {
        if (value is null or "") return "";
        return f.Format is not null ? f.Format(value, values) : Invariant(value);
    }

    /// <summary>The text an editor starts with.</summary>
    internal static string Draft(DataGridColumn f, DataGridRow? values)
    {
        var value = Value(f, values);
        if (value is null) return "";
        if (f.Type == DataGridCellType.Link) return CellTypes.LinkParts(value)?.Href ?? "";
        if (EditorOf(f) == DataGridEditor.Date && CellTypes.CivilDateOf(value) is { } day)
            return day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        return Invariant(value);
    }

    /// <summary>The value an editor's draft stands for.</summary>
    private static object? Parse(DataGridColumn f, string draft, DataGridRow? values, object? previous)
    {
        if (f.Parse is not null) return f.Parse(draft, values ?? new DataGridRow());
        var kind = EditorOf(f);
        if (kind == DataGridEditor.Number)
        {
            if (draft.Trim().Length == 0) return null;
            return double.TryParse(draft, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) ? n : double.NaN;
        }
        // A date input only edits the calendar day. Preserve the stored type and time when that day is unchanged.
        if (kind == DataGridEditor.Date && previous is DateOnly or DateTime && CellTypes.CivilDateOf(previous) == CellTypes.CivilDateOf(draft))
            return previous;
        if (kind is DataGridEditor.Date or DataGridEditor.Time or DataGridEditor.Select) return draft.Length == 0 ? null : draft;
        return draft;
    }

    private static double? AsNumber(object? v) => v switch
    {
        double d when double.IsFinite(d) => d,
        float f when float.IsFinite(f) => f,
        int i => i,
        long l => l,
        short s => s,
        byte b => b,
        decimal m => (double)m,
        uint u => u,
        ulong ul => ul,
        _ => null,
    };

    /// <summary>Two values are the same edit when they are equal; numbers compare by value.</summary>
    internal static bool SameValue(object? a, object? b)
    {
        if (a is null || b is null) return a is null && b is null;
        if (AsNumber(a) is { } x && AsNumber(b) is { } y) return x == y;
        return Equals(a, b);
    }

    internal static FieldEditOutcome Evaluate(DataGridColumn f, DataGridRow? values, string draft)
    {
        var previous = Value(f, values);
        var value = Parse(f, draft, values, previous);
        if (CellTypes.IsInvalidForType(f, value)) return new FieldEditOutcome(true);
        if (f.Validate?.Invoke(value, values ?? new DataGridRow()) is { } message) return new FieldEditOutcome(true, Message: message);
        return new FieldEditOutcome(false, value, previous, !SameValue(value, previous), TextOf(f, value, values));
    }

    /// <summary>One field for an export: typed values stay numbers, booleans and dates; everything else is the text shown.</summary>
    internal static object? ExportCell(DataGridColumn f, DataGridRow? values)
    {
        if (f.ExportValue is not null) return f.ExportValue(values ?? new DataGridRow());
        var value = Value(f, values);
        if (value is null) return null;
        if (value is double or float or int or long or decimal or bool or DateOnly or DateTime) return value;
        return Text(f, values);
    }

    /// <summary>The fields an export includes.</summary>
    internal static IReadOnlyList<DataGridColumn> Exportable(IReadOnlyList<DataGridColumn> fields) => fields.Where(f => f.Exportable).ToList();

    /// <summary>Which field a Tab / Shift+Tab from <paramref name="fieldId"/> moves to: the next (previous) editable field, or null past the end.</summary>
    internal static DataGridColumn? Neighbour(IReadOnlyList<DataGridColumn> editable, string fieldId, bool backwards)
    {
        var at = -1;
        for (var i = 0; i < editable.Count; i++) if (editable[i].Id == fieldId) { at = i; break; }
        var next = at + (backwards ? -1 : 1);
        return next >= 0 && next < editable.Count ? editable[next] : null;
    }
}
