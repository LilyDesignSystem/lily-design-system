// What a column holds, for a menu that filters it (tasks.md P88-T4b), as the TypeScript ports' columnFacets: each different value with its
// label and how many rows have it, how many rows have none, and the lowest and highest of a number or date column. Pure.

using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>One value of a column.</summary>
/// <param name="Id">The value as text, unique in the list: an option's, person's or file's id, an ISO date, a link's address.</param>
/// <param name="Label">What the column shows for it, or the <c>Id</c> when that is blank.</param>
/// <param name="Count">How many rows have it.</param>
/// <param name="Value">The value as the first row that has it holds it.</param>
public sealed record DataGridFacetValue(string Id, string Label, int Count, object? Value);

/// <summary>What a column holds.</summary>
/// <param name="Values">The different values, in the order the column sorts them.</param>
/// <param name="Empty">How many rows have no value. A formula that failed has none.</param>
/// <param name="Numbers">The lowest and highest of a number column, or of one with no type whose values are all numbers. Null when there is none.</param>
/// <param name="Dates">The lowest and highest of a date column. Null when there is none.</param>
public sealed record DataGridColumnFacets(IReadOnlyList<DataGridFacetValue> Values, int Empty, (double Min, double Max)? Numbers, (DateOnly Min, DateOnly Max)? Dates);

/// <summary>The facets of a column.</summary>
public static class DataGridFacets
{
    // One of a cell's values: Sort is what the column's comparison is given for it.
    private sealed record Member(string Id, string? Label, object Value, object Sort);

    private sealed class Found(Member member, string label)
    {
        public Member Member { get; } = member;
        public string Label { get; } = label;
        public int Count { get; set; } = 1;
    }

    /// <summary>
    /// The facets of one column over <paramref name="rows"/>. Pass the rows the other filters leave, so each count says what choosing
    /// that value would show. Labels, order and values are the column's own (<c>Type</c>, <c>Format</c>, <c>Compare</c>, <c>Accessor</c>),
    /// as the grid has them. A person or file cell counts once for each in it.
    /// </summary>
    public static DataGridColumnFacets Of(IReadOnlyList<DataGridRow> rows, DataGridColumn column, string? locale = null)
    {
        var resolved = CellTypes.Resolve(column, locale, rows);
        var computed = column.Type is DataGridCellType.Rollup or DataGridCellType.Formula;
        var isDate = computed ? column.ResultType == DataGridResultType.Date : column.Type == DataGridCellType.Date;
        var isNumber = computed ? column.ResultType == DataGridResultType.Number : column.Type == DataGridCellType.Number;
        // A column with no type is a number column when every value in it is a number.
        var mayBeNumber = column.Type == DataGridCellType.None;
        var found = new Dictionary<string, Found>(StringComparer.Ordinal);
        var numbers = new List<double>();
        var dates = new List<DateOnly>();
        var empty = 0;
        foreach (var row in rows)
        {
            var held = resolved.Accessor is not null ? resolved.Accessor(row) : row.GetValueOrDefault(column.Id);
            var members = MembersOf(column.Type, held);
            if (members.Count == 0) empty++;
            foreach (var member in members.DistinctBy(m => m.Id))
            {
                if (found.TryGetValue(member.Id, out var known))
                {
                    known.Count++;
                    continue;
                }
                var label = member.Label ?? (resolved.Format is not null ? resolved.Format(held, row) : Convert.ToString(held, CultureInfo.InvariantCulture));
                found[member.Id] = new Found(member, string.IsNullOrEmpty(label) ? member.Id : label);
                if (CellTypes.AsNumber(member.Value) is { } number) numbers.Add(number);
                else mayBeNumber = false;
                if (CellTypes.CivilDateOf(member.Value) is { } date) dates.Add(date);
            }
        }
        return new DataGridColumnFacets(
            found.Values
                .Order(Comparer<Found>.Create((a, b) => CellTypes.CompareValues(resolved, a.Member.Sort, b.Member.Sort, locale)))
                .Select(f => new DataGridFacetValue(f.Member.Id, f.Label, f.Count, f.Member.Value))
                .ToList(),
            empty,
            (isNumber || mayBeNumber) && numbers.Count > 0 ? (numbers.Min(), numbers.Max()) : null,
            isDate && dates.Count > 0 ? (dates.Min(), dates.Max()) : null);
    }

    // A cell's values: one, or each of its people or files. None when the cell is empty.
    private static IReadOnlyList<Member> MembersOf(DataGridCellType type, object? held)
    {
        if (held is null or "" or double.NaN or double.PositiveInfinity or double.NegativeInfinity
            or float.NaN or float.PositiveInfinity or float.NegativeInfinity) return Array.Empty<Member>();
        // A sort reads a cell as it is held, so one person of several is compared as a list of one.
        if (type == DataGridCellType.Person)
            return CellTypes.PeopleOf(held).Select(p => new Member(p.Id, CellTypes.PersonName(p), p, held is DataGridPerson ? p : new[] { p })).ToList();
        if (type == DataGridCellType.File)
            return CellTypes.FilesOf(held).Select(f => new Member(f.Id, f.Name, f, new[] { f })).ToList();
        if (held is not string && held is IEnumerable list && !list.Cast<object?>().Any()) return Array.Empty<Member>();
        return new[] { new Member(IdOf(type, held), null, held, held) };
    }

    // The text the filter helper compares for a value.
    private static string IdOf(DataGridCellType type, object held) => held switch
    {
        bool b => b ? "true" : "false",
        DateOnly d => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        DateTime d when type == DataGridCellType.Date => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        DataGridLink link => link.Href,
        DataGridZonedTime zoned => $"{zoned.Time} {zoned.TimeZone}",
        _ => Convert.ToString(held, CultureInfo.InvariantCulture) ?? "",
    };
}
