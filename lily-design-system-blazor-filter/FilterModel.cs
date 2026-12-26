// The filter model: a tree of rules and groups over typed fields, and everything that can be done with it that needs no
// browser — editing it immutably, validating it, and writing it out as JSON, SQL, MongoDB, OData or a predicate. Pure.
//
// Ported from the canonical Svelte package's filter-model.ts (shared/filter-model.ts). Plain data and no English: operator
// names are the stable ids below, and what they are called on screen is the consumer's (FilterLabels.OperatorName). No
// default locale: dates are ISO yyyy-MM-dd strings, numbers are numbers (double).

using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>What a field holds.</summary>
public enum FilterFieldType
{
    Text,
    Number,
    Date,
    /// <summary>A date known to the year, the month or the day (<c>2019</c>, <c>2019-03</c>, <c>2019-03-14</c>); rule values are full
    /// dates, and a comparison the row's precision cannot decide does not match, in every output and under <c>Not</c>.</summary>
    PartialDate,
    Select,
    Boolean,
}

/// <summary>The operator ids. Strings, so they are the same in every language port and in saved JSON.</summary>
public static class FilterOperators
{
    public const string Contains = "contains";
    public const string NotContains = "not-contains";
    public new const string Equals = "equals";
    public const string NotEquals = "not-equals";
    public const string StartsWith = "starts-with";
    public const string EndsWith = "ends-with";
    public const string Gt = "gt";
    public const string Gte = "gte";
    public const string Lt = "lt";
    public const string Lte = "lte";
    public const string Between = "between";
    public const string NotBetween = "not-between";
    public const string In = "in";
    public const string NotIn = "not-in";
    public const string IsEmpty = "is-empty";
    public const string IsNotEmpty = "is-not-empty";
    public const string IsTrue = "is-true";
    public const string IsFalse = "is-false";

    /// <summary>Every operator id, so an app can check that its operator names cover them all in each language.</summary>
    public static readonly IReadOnlyList<string> All = new[]
    {
        Contains, NotContains, Equals, NotEquals, StartsWith, EndsWith, Gt, Gte, Lt, Lte, Between, NotBetween, In, NotIn, IsEmpty, IsNotEmpty, IsTrue, IsFalse,
    };
}

/// <summary>A choice of a <c>Select</c> field.</summary>
public sealed record FilterOption(string Id, string Label);

/// <summary>A field the user can filter on.</summary>
public sealed record FilterField
{
    /// <summary>The key in the rows a predicate reads, and the key in JSON output.</summary>
    public required string Id { get; init; }

    /// <summary>Visible name.</summary>
    public required string Label { get; init; }

    /// <summary>Default <c>Text</c>.</summary>
    public FilterFieldType Type { get; init; } = FilterFieldType.Text;

    /// <summary><c>Select</c>: the choices (<c>in</c> / <c>equals</c> match the option ids).</summary>
    public IReadOnlyList<FilterOption>? Options { get; init; }

    /// <summary>The column name in SQL, MongoDB and OData output. Defaults to <c>Id</c>. SQL accepts only plain identifiers (letters, digits, <c>_</c>, dots).</summary>
    public string? Column { get; init; }

    /// <summary>Restrict the operators offered (in this order). Defaults to the type's own.</summary>
    public IReadOnlyList<string>? Operators { get; init; }
}

/// <summary>A rule or a group.</summary>
public abstract record FilterNode(string Id);

/// <summary>One condition. <c>Value</c> is text, a number (double), an ISO date, an option id, or option ids (<c>IReadOnlyList&lt;string&gt;</c>) for <c>in</c> / <c>not-in</c>.</summary>
public sealed record FilterRule(string Id, string Field, string Operator, object? Value = null, object? Value2 = null) : FilterNode(Id);

/// <summary>A group of rules and groups joined by <c>and</c> / <c>or</c>; <c>Not</c> negates the whole group.</summary>
public sealed record FilterGroup(string Id, string Combinator, bool Not, IReadOnlyList<FilterNode> Children) : FilterNode(Id);

/// <summary>Why a rule cannot be applied.</summary>
public enum RuleIssue
{
    UnknownField,
    UnknownOperator,
    MissingValue,
    InvalidValue,
    RangeOrder,
    UnknownOption,
}

/// <summary>Thrown by <see cref="FilterModel.ToSql"/> for a column that is not a plain identifier.</summary>
public sealed class FilterException : Exception
{
    public FilterException(string message) : base(message) { }
}

/// <summary>SQL dialects: identifier quoting, placeholder style, case-insensitive matching and boolean literals.</summary>
public enum SqlDialect
{
    Ansi,
    Postgres,
    MySql,
    Sqlite,
    MsSql,
}

/// <summary>The formats <see cref="FilterModel.FormatFilter"/> writes.</summary>
public enum FilterOutputFormat
{
    Json,
    Sql,
    Mongo,
    OData,
}

/// <summary>A SQL condition and its parameters.</summary>
public sealed record SqlResult(string Sql, IReadOnlyList<object?> Params);

/// <summary>The arity of an operator: how many values it takes. <c>Many</c> is a list.</summary>
public enum ValueArity
{
    None,
    One,
    Two,
    Many,
}

public static class FilterModel
{
    // ---------------------------------------------------------------------
    // Operators
    // ---------------------------------------------------------------------

    private static readonly IReadOnlyDictionary<FilterFieldType, string[]> OperatorsByType = new Dictionary<FilterFieldType, string[]>
    {
        [FilterFieldType.Text] = new[] { "contains", "not-contains", "equals", "not-equals", "starts-with", "ends-with", "is-empty", "is-not-empty" },
        [FilterFieldType.Number] = new[] { "equals", "not-equals", "gt", "gte", "lt", "lte", "between", "not-between", "is-empty", "is-not-empty" },
        [FilterFieldType.Date] = new[] { "equals", "not-equals", "gt", "gte", "lt", "lte", "between", "not-between", "is-empty", "is-not-empty" },
        [FilterFieldType.PartialDate] = new[] { "equals", "not-equals", "gt", "gte", "lt", "lte", "between", "not-between", "is-empty", "is-not-empty" },
        [FilterFieldType.Select] = new[] { "equals", "not-equals", "in", "not-in", "is-empty", "is-not-empty" },
        [FilterFieldType.Boolean] = new[] { "is-true", "is-false", "is-empty", "is-not-empty" },
    };

    /// <summary>The operators a field offers, in order.</summary>
    public static IReadOnlyList<string> OperatorsFor(FilterField? field)
        => field?.Operators is { Count: > 0 } custom ? custom : OperatorsByType[field?.Type ?? FilterFieldType.Text];

    /// <summary>How many values an operator takes: none, one, two (a range) or a list.</summary>
    public static ValueArity ArityOf(string op) => op switch
    {
        "is-empty" or "is-not-empty" or "is-true" or "is-false" => ValueArity.None,
        "between" or "not-between" => ValueArity.Two,
        "in" or "not-in" => ValueArity.Many,
        _ => ValueArity.One,
    };

    // ---------------------------------------------------------------------
    // Building and editing (immutable)
    // ---------------------------------------------------------------------

    private static int _counter;

    /// <summary>A node id, unique in this process's lifetime.</summary>
    public static string NewId(string prefix = "n") => prefix + Interlocked.Increment(ref _counter).ToString(CultureInfo.InvariantCulture);

    /// <summary>A new rule on <paramref name="fieldId"/> (or the first field) with that field's first operator.</summary>
    public static FilterRule CreateRule(IReadOnlyList<FilterField> fields, string? fieldId = null)
    {
        var field = fields.FirstOrDefault(f => f.Id == fieldId) ?? fields.FirstOrDefault();
        return new FilterRule(NewId("r"), field?.Id ?? "", OperatorsFor(field).FirstOrDefault() ?? "contains");
    }

    public static FilterGroup CreateGroup(string combinator = "and", IReadOnlyList<FilterNode>? children = null)
        => new(NewId("g"), combinator, false, children ?? Array.Empty<FilterNode>());

    /// <summary>A fresh empty filter.</summary>
    public static FilterGroup EmptyFilter() => CreateGroup("and");

    /// <summary>Replace the node with <paramref name="id"/> by <c>change(node)</c> (return null to delete it). The rest of the tree is shared, not copied.</summary>
    public static FilterGroup UpdateNode(FilterGroup root, string id, Func<FilterNode, FilterNode?> change)
    {
        if (root.Id == id) return change(root) is FilterGroup g ? g : root;
        var changed = false;
        var children = new List<FilterNode>();
        foreach (var child in root.Children)
        {
            if (child.Id == id)
            {
                changed = true;
                if (change(child) is { } next) children.Add(next);
            }
            else if (child is FilterGroup inner)
            {
                var next = UpdateNode(inner, id, change);
                if (!ReferenceEquals(next, inner)) changed = true;
                children.Add(next);
            }
            else children.Add(child);
        }
        return changed ? root with { Children = children } : root;
    }

    public static FilterGroup RemoveNode(FilterGroup root, string id) => UpdateNode(root, id, _ => null);

    /// <summary>
    /// The filter with every condition and group removed (the builder's "Remove all conditions"): the root keeps its id and its
    /// "and" or "or", and loses its "not", so the result is the empty filter, matching every row. Same as the TypeScript model.
    /// </summary>
    public static FilterGroup ClearFilter(FilterGroup root) =>
        root.Children.Count == 0 && !root.Not ? root : root with { Not = false, Children = Array.Empty<FilterNode>() };

    /// <summary>Add <paramref name="node"/> at the end of the group <paramref name="parentId"/> (the root when it is not found).</summary>
    public static FilterGroup AddNode(FilterGroup root, string parentId, FilterNode node)
        => UpdateNode(root, parentId, n => n is FilterGroup g ? g with { Children = g.Children.Append(node).ToList() } : n);

    /// <summary>A rule with another field: its operator resets to that field's first when the old one does not apply, and its values clear.</summary>
    public static FilterRule ChangeField(FilterRule rule, IReadOnlyList<FilterField> fields, string fieldId)
    {
        var operators = OperatorsFor(fields.FirstOrDefault(f => f.Id == fieldId));
        return rule with { Field = fieldId, Operator = operators.Contains(rule.Operator) ? rule.Operator : operators.FirstOrDefault() ?? rule.Operator, Value = null, Value2 = null };
    }

    /// <summary>A rule with another operator: values it no longer needs are dropped, and a list is kept only for <c>in</c>.</summary>
    public static FilterRule ChangeOperator(FilterRule rule, string op)
    {
        var arity = ArityOf(op);
        var wasMany = ArityOf(rule.Operator) == ValueArity.Many;
        return rule with
        {
            Operator = op,
            Value = arity == ValueArity.None ? null : arity == ValueArity.Many ? (wasMany ? rule.Value : null) : wasMany ? null : rule.Value,
            Value2 = arity == ValueArity.Two ? rule.Value2 : null,
        };
    }

    /// <summary>Every rule in the tree, depth first.</summary>
    public static IReadOnlyList<FilterRule> RulesOf(FilterGroup group)
        => group.Children.SelectMany(c => c is FilterRule r ? new[] { r } : RulesOf((FilterGroup)c)).ToList();

    // ---------------------------------------------------------------------
    // Validation
    // ---------------------------------------------------------------------

    private static readonly Regex IsoDate = new(@"^(\d{4})-(\d{2})-(\d{2})$", RegexOptions.Compiled);

    /// <summary>A real calendar date written yyyy-MM-dd.</summary>
    public static bool IsIsoDate(object? value)
    {
        if (value is not string s) return false;
        var m = IsoDate.Match(s);
        if (!m.Success) return false;
        var (y, mo, d) = (int.Parse(m.Groups[1].Value), int.Parse(m.Groups[2].Value), int.Parse(m.Groups[3].Value));
        if (y < 1 || mo < 1 || mo > 12 || d < 1) return false;
        return d <= DateTime.DaysInMonth(y, mo);
    }

    private static bool TryNumber(object? v, out double number)
    {
        switch (v)
        {
            case double d: number = d; return double.IsFinite(d);
            case float f: number = f; return float.IsFinite(f);
            case int or long or short or byte or decimal: number = Convert.ToDouble(v, CultureInfo.InvariantCulture); return true;
            default: number = double.NaN; return false;
        }
    }

    private static IReadOnlyList<string>? AsList(object? v)
        => v switch
        {
            IReadOnlyList<string> l => l,
            IEnumerable<string> e => e.ToList(),
            _ => null,
        };

    /// <summary>Why a rule cannot be applied, or null when it can. An incomplete rule is a normal state while the user is still typing.</summary>
    public static RuleIssue? RuleIssueOf(FilterRule rule, IReadOnlyList<FilterField> fields)
    {
        var field = fields.FirstOrDefault(f => f.Id == rule.Field);
        if (field is null) return RuleIssue.UnknownField;
        if (!OperatorsFor(field).Contains(rule.Operator)) return RuleIssue.UnknownOperator;
        var arity = ArityOf(rule.Operator);
        if (arity == ValueArity.None) return null;

        RuleIssue? Check(object? v)
        {
            if (v is null || v is string { Length: 0 }) return RuleIssue.MissingValue;
            return field.Type switch
            {
                FilterFieldType.Number => TryNumber(v, out _) ? null : RuleIssue.InvalidValue,
                FilterFieldType.Date or FilterFieldType.PartialDate => IsIsoDate(v) ? null : RuleIssue.InvalidValue,
                FilterFieldType.Select => v is string id && (field.Options ?? Array.Empty<FilterOption>()).Any(o => o.Id == id) ? null : RuleIssue.UnknownOption,
                _ => v is string ? null : RuleIssue.InvalidValue,
            };
        }

        if (arity == ValueArity.Many)
        {
            if (AsList(rule.Value) is not { Count: > 0 } list) return RuleIssue.MissingValue;
            foreach (var v in list)
                if (Check(v) is { } issue) return issue;
            return null;
        }
        if (Check(rule.Value) is { } first) return first;
        if (arity == ValueArity.Two)
        {
            if (Check(rule.Value2) is { } second) return second;
            if (field.Type == FilterFieldType.Number)
            {
                TryNumber(rule.Value, out var a);
                TryNumber(rule.Value2, out var b);
                if (a > b) return RuleIssue.RangeOrder;
            }
            else if (string.CompareOrdinal(Convert.ToString(rule.Value, CultureInfo.InvariantCulture), Convert.ToString(rule.Value2, CultureInfo.InvariantCulture)) > 0) return RuleIssue.RangeOrder;
        }
        return null;
    }

    /// <summary>The id the JSON and the saved form use for an issue: <c>unknown-field</c>, <c>missing-value</c>, ….</summary>
    public static string IssueId(RuleIssue issue) => issue switch
    {
        RuleIssue.UnknownField => "unknown-field",
        RuleIssue.UnknownOperator => "unknown-operator",
        RuleIssue.MissingValue => "missing-value",
        RuleIssue.InvalidValue => "invalid-value",
        RuleIssue.RangeOrder => "range-order",
        _ => "unknown-option",
    };

    /// <summary>The tree an output is made from: rules with an issue, and groups left empty by that, are dropped. Null when nothing is left.</summary>
    public static FilterGroup? Normalise(FilterGroup group, IReadOnlyList<FilterField> fields)
    {
        var children = new List<FilterNode>();
        foreach (var child in group.Children)
        {
            if (child is FilterRule rule)
            {
                if (RuleIssueOf(rule, fields) is null) children.Add(rule);
            }
            else if (Normalise((FilterGroup)child, fields) is { } inner) children.Add(inner);
        }
        return children.Count > 0 ? group with { Children = children } : null;
    }

    // ---------------------------------------------------------------------
    // Predicate (filter rows in memory)
    // ---------------------------------------------------------------------

    private static string AsText(object? v) => v switch
    {
        null => "",
        bool b => b ? "true" : "false",
        string s => s,
        IFormattable f => f.ToString(null, CultureInfo.InvariantCulture),
        _ => v.ToString() ?? "",
    };

    private static bool IsBlank(object? v) => v is null or "" || (v is System.Collections.ICollection { Count: 0 });

    private static double NumberOf(object? v)
        => TryNumber(v, out var d) ? d : v is string s && double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var parsed) ? parsed : double.NaN;

    // A row's value for a field. A date is its ISO text, which the comparisons need; the invariant culture writes "03/01/2026". A
    // DateTime or DateTimeOffset in a date field is the day it shows on its own clock.
    private static object? CellOf(FilterField field, IReadOnlyDictionary<string, object?> row)
    {
        row.TryGetValue(field.Id, out var raw);
        var isDate = field.Type is FilterFieldType.Date or FilterFieldType.PartialDate;
        return raw switch
        {
            DateOnly d => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            DateTime d when isDate => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            DateTimeOffset d when isDate => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            _ => raw,
        };
    }

    private static bool RuleMatches(FilterRule rule, FilterField field, IReadOnlyDictionary<string, object?> row)
    {
        var raw = CellOf(field, row);
        var type = field.Type;
        var (op, value, value2) = (rule.Operator, rule.Value, rule.Value2);
        switch (op)
        {
            case "is-empty": return IsBlank(raw);
            case "is-not-empty": return !IsBlank(raw);
            case "is-true": return raw is true;
            case "is-false": return raw is false;
            case "contains": return SearchText.Fold(AsText(raw)).Contains(SearchText.Fold(AsText(value)), StringComparison.Ordinal);
            case "not-contains": return !SearchText.Fold(AsText(raw)).Contains(SearchText.Fold(AsText(value)), StringComparison.Ordinal);
            case "starts-with": return SearchText.Fold(AsText(raw)).StartsWith(SearchText.Fold(AsText(value)), StringComparison.Ordinal);
            case "ends-with": return SearchText.Fold(AsText(raw)).EndsWith(SearchText.Fold(AsText(value)), StringComparison.Ordinal);
            case "in": return AsList(value) is { } inList && inList.Any(v => AsText(raw) == v);
            case "not-in": return !(AsList(value) is { } notInList && notInList.Any(v => AsText(raw) == v));
        }
        // Comparisons: numbers numerically, dates and everything else as text (ISO dates sort as text).
        if (type == FilterFieldType.Number)
        {
            var left = NumberOf(raw);
            var (a, b) = (NumberOf(value), NumberOf(value2));
            if (IsBlank(raw) || double.IsNaN(left)) return op is "not-equals" or "not-between";
            return op switch
            {
                "equals" => left == a,
                "not-equals" => left != a,
                "gt" => left > a,
                "gte" => left >= a,
                "lt" => left < a,
                "lte" => left <= a,
                "between" => left >= a && left <= b,
                "not-between" => left < a || left > b,
                _ => false,
            };
        }
        var l = AsText(raw);
        var (ta, tb) = (AsText(value), AsText(value2));
        if (IsBlank(raw)) return op is "not-equals" or "not-between";
        int Cmp(string x, string y) => string.CompareOrdinal(x, y);
        return op switch
        {
            "equals" => type == FilterFieldType.Text ? SearchText.Fold(l) == SearchText.Fold(ta) : l == ta,
            "not-equals" => type == FilterFieldType.Text ? SearchText.Fold(l) != SearchText.Fold(ta) : l != ta,
            "gt" => Cmp(l, ta) > 0,
            "gte" => Cmp(l, ta) >= 0,
            "lt" => Cmp(l, ta) < 0,
            "lte" => Cmp(l, ta) <= 0,
            "between" => Cmp(l, ta) >= 0 && Cmp(l, tb) <= 0,
            "not-between" => Cmp(l, ta) < 0 || Cmp(l, tb) > 0,
            _ => false,
        };
    }

    // ---------------------------------------------------------------------
    // Partial dates: three-valued comparison (the twin of shared/filter-model.ts)
    // ---------------------------------------------------------------------

    private static readonly Regex YearOnly = new(@"^\d{4}$", RegexOptions.Compiled);
    private static readonly Regex YearMonth = new(@"^\d{4}-(\d{2})$", RegexOptions.Compiled);

    /// <summary>A row value of a partial-date field: <c>YYYY</c>, <c>YYYY-MM</c> or <c>YYYY-MM-DD</c>, each a real year, month or day.</summary>
    public static bool IsPartialDate(object? value)
    {
        if (value is not string s) return false;
        if (YearOnly.IsMatch(s)) return true;
        var m = YearMonth.Match(s);
        if (m.Success) return int.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture) is >= 1 and <= 12;
        return IsIsoDate(s);
    }

    private static readonly int[] PartialLengths = { 4, 7, 10 };

    /// <summary>The row's text has <see cref="Length"/> characters and stands in one of <see cref="Relations"/> ('&lt;', '=', '&gt;')
    /// to <see cref="Key"/>, the rule's date cut to that length.
    /// A length other than 4, 7 or 10, or relations other than one of the six operators, throws <see cref="FilterException"/>:
    /// no writer is left to write a value it cannot (tasks.md P48-T13).</summary>
    public sealed record PartialDateAtom
    {
        public PartialDateAtom(int length, string relations, string key)
        {
            if (length is not (4 or 7 or 10)) throw new FilterException($"a partial-date atom's length is 4, 7 or 10, not {length}");
            if (relations is not ("<" or "<=" or ">" or ">=" or "=" or "<>"))
                throw new FilterException($"a partial-date atom needs one or two relations, not \"{relations}\"");
            Length = length;
            Relations = relations;
            Key = key ?? throw new FilterException("a partial-date atom needs a key");
        }
        public int Length { get; }
        public string Relations { get; }
        public string Key { get; }
    }

    /// <summary>A condition on one row's text: an atom, a blank value, or any / all of other conditions. Only the four below
    /// exist (the constructor is not public), and an empty any or all throws <see cref="FilterException"/>.</summary>
    public abstract record PartialDateCondition
    {
        private protected PartialDateCondition() { }
    }
    public sealed record AtomCondition(PartialDateAtom Atom) : PartialDateCondition;
    public sealed record BlankCondition : PartialDateCondition;
    public sealed record AnyCondition : PartialDateCondition
    {
        public AnyCondition(IReadOnlyList<PartialDateCondition> items) => Items = NonEmpty(items);
        public IReadOnlyList<PartialDateCondition> Items { get; }
    }
    public sealed record AllCondition : PartialDateCondition
    {
        public AllCondition(IReadOnlyList<PartialDateCondition> items) => Items = NonEmpty(items);
        public IReadOnlyList<PartialDateCondition> Items { get; }
    }

    private static IReadOnlyList<PartialDateCondition> NonEmpty(IReadOnlyList<PartialDateCondition> items)
        => items is { Count: > 0 } ? items : throw new FilterException("a partial-date any or all condition needs at least one condition");

    /// <summary>When a partial-date rule is definitely true and when definitely false; a row in neither never matches.</summary>
    public sealed record PartialDateRailsResult(PartialDateCondition WhenTrue, PartialDateCondition WhenFalse);

    private static PartialDateRailsResult BoundRails(string op, string date)
    {
        var year = int.Parse(date[..4], CultureInfo.InvariantCulture);
        var month = int.Parse(date.Substring(5, 2), CultureInfo.InvariantCulture);
        var day = int.Parse(date.Substring(8, 2), CultureInfo.InvariantCulture);
        var whenTrue = new List<PartialDateCondition>();
        // A blank row is false for a comparison, as for every other field type.
        var whenFalse = new List<PartialDateCondition> { new BlankCondition() };
        foreach (var length in PartialLengths)
        {
            var key = date[..length];
            var first = length == 10 || (length == 7 ? day == 1 : month == 1 && day == 1);
            var last = length == 10 || (length == 7 ? day == DateTime.DaysInMonth(year, month) : month == 12 && day == 31);
            var (t, f) = op switch
            {
                "lt" => ("<", first ? ">=" : ">"),
                "lte" => (last ? "<=" : "<", ">"),
                "gt" => (">", last ? "<=" : "<"),
                "gte" => (first ? ">=" : ">", "<"),
                "equals" => (length == 10 ? "=" : "", "<>"),
                _ => throw new FilterException("not a bound operator"),
            };
            if (t.Length > 0) whenTrue.Add(new AtomCondition(new PartialDateAtom(length, t, key)));
            whenFalse.Add(new AtomCondition(new PartialDateAtom(length, f, key)));
        }
        return new PartialDateRailsResult(new AnyCondition(whenTrue), new AnyCondition(whenFalse));
    }

    /// <summary>The two rails of a comparison rule on a partial-date field. Negation swaps them, so "cannot tell" stays so.</summary>
    public static PartialDateRailsResult PartialDateRails(FilterRule rule)
    {
        var v = AsText(rule.Value);
        static PartialDateRailsResult Swap(PartialDateRailsResult r) => new(r.WhenFalse, r.WhenTrue);
        PartialDateRailsResult Between()
        {
            var low = BoundRails("gte", v);
            var high = BoundRails("lte", AsText(rule.Value2));
            return new(new AllCondition(new[] { low.WhenTrue, high.WhenTrue }), new AnyCondition(new[] { low.WhenFalse, high.WhenFalse }));
        }
        return rule.Operator switch
        {
            "lt" or "lte" or "gt" or "gte" or "equals" => BoundRails(rule.Operator, v),
            "not-equals" => Swap(BoundRails("equals", v)),
            "between" => Between(),
            "not-between" => Swap(Between()),
            _ => throw new FilterException("not a comparison operator"),
        };
    }

    private static bool Holds(PartialDateCondition condition, object? raw) => condition switch
    {
        BlankCondition => IsBlank(raw),
        AnyCondition any => any.Items.Any(c => Holds(c, raw)),
        AllCondition all => all.Items.All(c => Holds(c, raw)),
        AtomCondition { Atom: var a } => raw is string s && IsPartialDate(s) && s.Length == a.Length
            && RelationHolds(a.Relations, string.CompareOrdinal(s, a.Key)),
        _ => throw new FilterException("not a partial-date condition"),
    };

    // The relations are written as an operator ("<", "<=", "<>", ...); the comparison's sign picks which hold.
    private static bool RelationHolds(string op, int sign) => op switch
    {
        "<" => sign < 0,
        "<=" => sign <= 0,
        ">" => sign > 0,
        ">=" => sign >= 0,
        "=" => sign == 0,
        "<>" => sign != 0,
        _ => throw new FilterException("not a partial-date relation"),
    };

    private static bool IsPartialComparison(FilterRule rule, FilterField? field)
        => field?.Type == FilterFieldType.PartialDate && rule.Operator is not ("is-empty" or "is-not-empty");

    private static bool HasPartialComparison(FilterNode node, IReadOnlyDictionary<string, FilterField> byId) => node switch
    {
        FilterRule r => IsPartialComparison(r, byId.GetValueOrDefault(r.Field)),
        FilterGroup g => g.Children.Any(c => HasPartialComparison(c, byId)),
        _ => false,
    };

    // Both rails of a node, lazily, so an output that numbers its parameters binds only what it writes (see writeRails in TS).
    private sealed record Rails<T>(Func<T> WhenTrue, Func<T> WhenFalse);

    private static Rails<T> WriteRails<T>(FilterNode node, IReadOnlyDictionary<string, FilterField> byId,
        Func<FilterRule, T> plainRule, Func<FilterGroup, T> plainGroup, Func<T, T> negate,
        Func<IReadOnlyList<T>, string, T> join, Func<PartialDateCondition, FilterField, T> condition)
    {
        if (node is FilterRule r)
        {
            var field = byId[r.Field];
            if (IsPartialComparison(r, field))
            {
                var rails = PartialDateRails(r);
                return new(() => condition(rails.WhenTrue, field), () => condition(rails.WhenFalse, field));
            }
            return new(() => plainRule(r), () => negate(plainRule(r)));
        }
        var g = (FilterGroup)node;
        if (!HasPartialComparison(g, byId)) return new(() => plainGroup(g), () => negate(plainGroup(g)));
        var children = g.Children.Select(c => WriteRails(c, byId, plainRule, plainGroup, negate, join, condition)).ToList();
        var other = g.Combinator == "and" ? "or" : "and";
        var result = new Rails<T>(
            () => join(children.Select(c => c.WhenTrue()).ToList(), g.Combinator),
            () => join(children.Select(c => c.WhenFalse()).ToList(), other));
        return g.Not ? new(result.WhenFalse, result.WhenTrue) : result;
    }

    private static string LengthPattern(int length) => length switch { 4 => "____", 7 => "____-__", _ => "____-__-__" };

    /// <summary>A function that says whether a row (a record by field id) passes. An empty filter passes every row.</summary>
    public static Func<IReadOnlyDictionary<string, object?>, bool> ToPredicate(FilterGroup group, IReadOnlyList<FilterField> fields)
    {
        if (Normalise(group, fields) is not { } tree) return _ => true;
        var byId = fields.ToDictionary(f => f.Id);
        // Three-valued: a partial-date comparison can be "cannot tell" (null), which and, or and not keep (Kleene logic); a row
        // matches only when the whole filter is true. Every other rule is true or false, so a filter without one is unchanged.
        bool? Test(FilterNode node, IReadOnlyDictionary<string, object?> row)
        {
            if (node is FilterRule rule)
            {
                var field = byId[rule.Field];
                if (!IsPartialComparison(rule, field)) return RuleMatches(rule, field, row);
                var rails = PartialDateRails(rule);
                var raw = CellOf(field, row);
                if (Holds(rails.WhenTrue, raw)) return true;
                return Holds(rails.WhenFalse, raw) ? false : null;
            }
            var g = (FilterGroup)node;
            var results = g.Children.Select(c => Test(c, row)).ToList();
            bool? ok = g.Combinator == "and"
                ? results.Contains(false) ? false : results.Contains(null) ? null : true
                : results.Contains(true) ? true : results.Contains(null) ? null : false;
            return g.Not && ok is { } b ? !b : ok;
        }
        return row => Test(tree, row) == true;
    }

    // ---------------------------------------------------------------------
    // JSON
    // ---------------------------------------------------------------------

    internal static JsonNode? ToNode(object? value) => value switch
    {
        null => null,
        string s => JsonValue.Create(s),
        bool b => JsonValue.Create(b),
        double d => JsonValue.Create(d),
        int i => JsonValue.Create(i),
        long l => JsonValue.Create(l),
        decimal m => JsonValue.Create(m),
        JsonNode n => n.DeepClone(),
        IEnumerable<string> list => new JsonArray(list.Select(x => (JsonNode?)JsonValue.Create(x)).ToArray()),
        _ => JsonValue.Create(Convert.ToString(value, CultureInfo.InvariantCulture)),
    };

    /// <summary>The filter as plain, id-free JSON that <see cref="FromJson"/> reads back. Incomplete rules are left out. Null when nothing is left.</summary>
    public static JsonObject? ToJson(FilterGroup group, IReadOnlyList<FilterField> fields)
    {
        if (Normalise(group, fields) is not { } tree) return null;
        JsonObject Write(FilterGroup g)
        {
            var o = new JsonObject { ["combinator"] = g.Combinator };
            if (g.Not) o["not"] = true;
            o["rules"] = new JsonArray(g.Children.Select(c =>
            {
                if (c is FilterGroup inner) return (JsonNode?)Write(inner);
                var r = (FilterRule)c;
                var rule = new JsonObject { ["field"] = r.Field, ["operator"] = r.Operator };
                var arity = ArityOf(r.Operator);
                if (arity != ValueArity.None) rule["value"] = ToNode(r.Value);
                if (arity == ValueArity.Two) rule["value2"] = ToNode(r.Value2);
                return rule;
            }).ToArray());
            return o;
        }
        return Write(tree);
    }

    private static object? FromNode(JsonNode? node)
    {
        if (node is null) return null;
        if (node is JsonArray array) return array.Select(x => FromNode(x)?.ToString() ?? "").ToList();
        if (node is JsonValue v)
        {
            if (v.TryGetValue<string>(out var s)) return s;
            if (v.TryGetValue<bool>(out var b)) return b;
            if (v.TryGetValue<double>(out var d)) return d;
        }
        return null;
    }

    /// <summary>Read <see cref="ToJson"/> output back into a tree with fresh ids. Anything that is not a valid rule for <paramref name="fields"/> is reported, not guessed at.</summary>
    public static (FilterGroup Group, IReadOnlyList<string> Errors) FromJson(JsonNode? json, IReadOnlyList<FilterField> fields)
    {
        var errors = new List<string>();
        FilterNode? Read(JsonNode? node, string path)
        {
            if (node is not JsonObject o)
            {
                errors.Add($"{path}: not an object");
                return null;
            }
            if (o["rules"] is JsonArray rules)
            {
                var c = o["combinator"]?.GetValueKind() == JsonValueKind.String ? o["combinator"]!.GetValue<string>() : null;
                var combinator = c == "or" ? "or" : c == "and" || o["combinator"] is null ? "and" : null;
                if (combinator is null)
                {
                    errors.Add($"{path}: unknown combinator");
                    return null;
                }
                var children = rules.Select((r, i) => Read(r, $"{path}.rules[{i}]")).OfType<FilterNode>().ToList();
                return CreateGroup(combinator, children) with { Not = o["not"] is JsonValue nv && nv.TryGetValue<bool>(out var not) && not };
            }
            if (o["field"] is JsonValue f && f.TryGetValue<string>(out var field) && o["operator"] is JsonValue p && p.TryGetValue<string>(out var op))
            {
                var rule = new FilterRule(NewId("r"), field, op, FromNode(o["value"]), FromNode(o["value2"]));
                if (RuleIssueOf(rule, fields) is { } issue)
                {
                    errors.Add($"{path}: {IssueId(issue)}");
                    return null;
                }
                return rule;
            }
            errors.Add($"{path}: neither a rule nor a group");
            return null;
        }
        var root = Read(json, "$");
        if (root is FilterGroup group) return (group, errors);
        return (root is not null ? CreateGroup("and", new[] { root }) : EmptyFilter(), errors);
    }

    // ---------------------------------------------------------------------
    // SQL
    // ---------------------------------------------------------------------

    private static readonly Regex Identifier = new(@"^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$", RegexOptions.Compiled);

    private static string QuoteIdentifier(string name, SqlDialect dialect)
    {
        if (!Identifier.IsMatch(name)) throw new FilterException($"not a plain SQL identifier: {JsonSerializer.Serialize(name)}");
        var (open, close) = dialect switch { SqlDialect.MySql => ("`", "`"), SqlDialect.MsSql => ("[", "]"), _ => ("\"", "\"") };
        return string.Join(".", name.Split('.').Select(part => open + part + close));
    }

    private static string EscapeLike(string text) => Regex.Replace(text, @"[\\%_]", m => "\\" + m.Value);

    private static string SqlLiteral(object? value) => value switch
    {
        null => "NULL",
        double d => d.ToString("R", CultureInfo.InvariantCulture),
        int or long or decimal or float => Convert.ToString(value, CultureInfo.InvariantCulture)!,
        bool b => b ? "1" : "0",
        _ => "'" + AsText(value).Replace("'", "''") + "'",
    };

    /// <summary>
    /// The filter as the condition of a SQL <c>WHERE</c> clause (without the word) and its parameters. Values are always parameters unless
    /// <paramref name="inline"/>; column names come only from the declared fields and must be plain identifiers; <c>LIKE</c> text is escaped.
    /// An empty filter is an empty condition with no parameters.
    /// </summary>
    public static SqlResult ToSql(FilterGroup group, IReadOnlyList<FilterField> fields, SqlDialect dialect = SqlDialect.Ansi, bool inline = false)
    {
        if (Normalise(group, fields) is not { } tree) return new SqlResult("", Array.Empty<object?>());
        var byId = fields.ToDictionary(f => f.Id);
        var parameters = new List<object?>();
        string Bind(object? value)
        {
            if (inline) return SqlLiteral(value);
            parameters.Add(value is bool b && dialect is SqlDialect.MsSql or SqlDialect.Sqlite ? (b ? 1 : 0) : value);
            return dialect == SqlDialect.Postgres ? "$" + parameters.Count : dialect == SqlDialect.MsSql ? "@p" + parameters.Count : "?";
        }
        // MySQL reads a backslash in a string literal as an escape itself, so its ESCAPE character is written twice.
        var escapeClause = dialect == SqlDialect.MySql ? "ESCAPE '\\\\'" : "ESCAPE '\\'";
        string Like(string column, string pattern, bool negate)
        {
            if (dialect == SqlDialect.Postgres) return $"{column} {(negate ? "NOT ILIKE" : "ILIKE")} {Bind(pattern)} {escapeClause}";
            return $"LOWER({column}) {(negate ? "NOT LIKE" : "LIKE")} LOWER({Bind(pattern)}) {escapeClause}";
        }
        // A missing value matches only the negative conditions, as in the predicate. SQL answers a comparison with NULL "unknown",
        // so a negative one says `IS NULL OR`, and under a `NOT` (`negated`) a positive one says `IS NOT NULL AND`.
        string Rule(FilterRule r, bool negated)
        {
            var field = byId[r.Field];
            var column = QuoteIdentifier(field.Column ?? field.Id, dialect);
            var text = field.Type == FilterFieldType.Text;
            var emptyAsText = text || field.Type == FilterFieldType.PartialDate;
            var v = r.Value;
            string List() => string.Join(", ", (AsList(v) ?? Array.Empty<string>()).Select(x => Bind(x)));
            string OrMissing(string x) => $"({column} IS NULL OR {x})";
            string Present(string x) => negated ? $"({column} IS NOT NULL AND {x})" : x;
            return r.Operator switch
            {
                "contains" => Present(Like(column, $"%{EscapeLike(AsText(v))}%", false)),
                "not-contains" => OrMissing(Like(column, $"%{EscapeLike(AsText(v))}%", true)),
                "starts-with" => Present(Like(column, $"{EscapeLike(AsText(v))}%", false)),
                "ends-with" => Present(Like(column, $"%{EscapeLike(AsText(v))}", false)),
                "equals" => Present(text ? $"LOWER({column}) = LOWER({Bind(v)})" : $"{column} = {Bind(v)}"),
                "not-equals" => OrMissing(text ? $"LOWER({column}) <> LOWER({Bind(v)})" : $"{column} <> {Bind(v)}"),
                "gt" => Present($"{column} > {Bind(v)}"),
                "gte" => Present($"{column} >= {Bind(v)}"),
                "lt" => Present($"{column} < {Bind(v)}"),
                "lte" => Present($"{column} <= {Bind(v)}"),
                "between" => Present($"{column} BETWEEN {Bind(v)} AND {Bind(r.Value2)}"),
                "not-between" => OrMissing($"{column} NOT BETWEEN {Bind(v)} AND {Bind(r.Value2)}"),
                "in" => Present($"{column} IN ({List()})"),
                "not-in" => OrMissing($"{column} NOT IN ({List()})"),
                "is-empty" => emptyAsText ? $"({column} IS NULL OR {column} = '')" : $"{column} IS NULL",
                "is-not-empty" => emptyAsText ? $"({column} IS NOT NULL AND {column} <> '')" : $"{column} IS NOT NULL",
                "is-true" => Present($"{column} = {Bind(true)}"),
                "is-false" => Present($"{column} = {Bind(false)}"),
                _ => throw new FilterException($"unknown operator: {r.Operator}"),
            };
        }
        string Write(FilterGroup g, bool top, bool negated)
        {
            var under = negated || g.Not;
            var parts = g.Children.Select(c => c is FilterRule r ? Rule(r, under) : Write((FilterGroup)c, false, under)).ToList();
            var joined = string.Join(g.Combinator == "and" ? " AND " : " OR ", parts);
            if (g.Not) return $"NOT ({joined})";
            return parts.Count > 1 && !top ? $"({joined})" : joined;
        }
        if (!HasPartialComparison(tree, byId)) return new SqlResult(Write(tree, true, false), parameters);
        // BoundRails never builds an empty list, so no writer needs a case for one (the TypeScript model says the same).
        string Condition(PartialDateCondition c, FilterField field)
        {
            var column = QuoteIdentifier(field.Column ?? field.Id, dialect);
            switch (c)
            {
                case BlankCondition: return $"({column} IS NULL OR {column} = '')";
                case AtomCondition { Atom: var a }: return $"({column} LIKE '{LengthPattern(a.Length)}' AND {column} {a.Relations} {Bind(a.Key)})";
                default:
                    var any = c is AnyCondition;
                    var items = c is AnyCondition ac ? ac.Items : ((AllCondition)c).Items;
                    var parts = items.Select(x => Condition(x, field)).ToList();
                    return parts.Count == 1 ? parts[0] : "(" + string.Join(any ? " OR " : " AND ", parts) + ")";
            }
        }
        // Both rails may be negated, so these are written as if under a `NOT`.
        var rails = WriteRails<string>(tree, byId, r => Rule(r, true), g => Write(g, false, true), x => $"NOT ({x})",
            (parts, comb) => parts.Count == 1 ? parts[0] : "(" + string.Join(comb == "and" ? " AND " : " OR ", parts) + ")", Condition);
        return new SqlResult(rails.WhenTrue(), parameters);
    }

    // ---------------------------------------------------------------------
    // MongoDB
    // ---------------------------------------------------------------------

    private static string EscapeRegex(string text) => Regex.Replace(text, @"[.*+?^${}()|\[\]\\]", m => "\\" + m.Value);

    /// <summary>The filter as a MongoDB query document. An empty filter is <c>{}</c>. A negated text match is <c>{ $not: { $regex, $options } }</c> (JSON has no regex literal).</summary>
    public static JsonObject ToMongo(FilterGroup group, IReadOnlyList<FilterField> fields)
    {
        if (Normalise(group, fields) is not { } tree) return new JsonObject();
        var byId = fields.ToDictionary(f => f.Id);
        JsonObject Obj(string key, JsonNode? value) => new() { [key] = value };
        JsonObject Regex(string source) => new() { ["$regex"] = source, ["$options"] = "i" };
        JsonObject Rule(FilterRule r)
        {
            var field = byId[r.Field];
            var key = field.Column ?? field.Id;
            var text = field.Type is FilterFieldType.Text or FilterFieldType.PartialDate;
            var v = r.Value;
            return r.Operator switch
            {
                "contains" => Obj(key, Regex(EscapeRegex(AsText(v)))),
                "not-contains" => Obj(key, Obj("$not", Regex(EscapeRegex(AsText(v))))),
                "starts-with" => Obj(key, Regex("^" + EscapeRegex(AsText(v)))),
                "ends-with" => Obj(key, Regex(EscapeRegex(AsText(v)) + "$")),
                "equals" => Obj(key, ToNode(v)),
                "not-equals" => Obj(key, Obj("$ne", ToNode(v))),
                "gt" => Obj(key, Obj("$gt", ToNode(v))),
                "gte" => Obj(key, Obj("$gte", ToNode(v))),
                "lt" => Obj(key, Obj("$lt", ToNode(v))),
                "lte" => Obj(key, Obj("$lte", ToNode(v))),
                "between" => Obj(key, new JsonObject { ["$gte"] = ToNode(v), ["$lte"] = ToNode(r.Value2) }),
                // `null` is a missing value, which no comparison matches and a negative condition must.
                "not-between" => Obj("$or", new JsonArray(Obj(key, null), Obj(key, Obj("$lt", ToNode(v))), Obj(key, Obj("$gt", ToNode(r.Value2))))),
                "in" => Obj(key, Obj("$in", ToNode(v))),
                "not-in" => Obj(key, Obj("$nin", ToNode(v))),
                "is-empty" => text ? Obj("$or", new JsonArray(Obj(key, null), Obj(key, ""))) : Obj(key, null),
                "is-not-empty" => text ? Obj("$and", new JsonArray(Obj(key, Obj("$ne", null)), Obj(key, Obj("$ne", "")))) : Obj(key, Obj("$ne", null)),
                "is-true" => Obj(key, true),
                "is-false" => Obj(key, false),
                _ => throw new FilterException($"unknown operator: {r.Operator}"),
            };
        }
        JsonObject Write(FilterGroup g)
        {
            var parts = g.Children.Select(c => c is FilterRule r ? Rule(r) : Write((FilterGroup)c)).ToList();
            var body = parts.Count == 1 ? parts[0] : Obj(g.Combinator == "and" ? "$and" : "$or", new JsonArray(parts.Select(p => (JsonNode?)p).ToArray()));
            return g.Not ? Obj("$nor", new JsonArray(body)) : body;
        }
        if (!HasPartialComparison(tree, byId)) return Write(tree);
        JsonArray Array(IEnumerable<JsonObject> items) => new(items.Select(p => (JsonNode?)p).ToArray());
        JsonObject Condition(PartialDateCondition c, FilterField field)
        {
            var key = field.Column ?? field.Id;
            switch (c)
            {
                case BlankCondition: return Obj("$or", new JsonArray(Obj(key, null), Obj(key, "")));
                case AtomCondition { Atom: var a }:
                    var shape = Obj(key, Obj("$regex", $"^.{{{a.Length}}}$"));
                    var compare = a.Relations == "=" ? Obj(key, a.Key)
                        : Obj(key, Obj(a.Relations switch { "<" => "$lt", ">" => "$gt", "<=" => "$lte", ">=" => "$gte", "<>" => "$ne", _ => throw new FilterException("not a partial-date relation") }, a.Key));
                    return Obj("$and", new JsonArray(shape, compare));
                default:
                    var any = c is AnyCondition;
                    var items = c is AnyCondition ac ? ac.Items : ((AllCondition)c).Items;
                    var parts = items.Select(x => Condition(x, field)).ToList();
                    return parts.Count == 1 ? parts[0] : Obj(any ? "$or" : "$and", Array(parts));
            }
        }
        var rails = WriteRails<JsonObject>(tree, byId, Rule, Write, x => Obj("$nor", new JsonArray(x)),
            (parts, comb) => parts.Count == 1 ? parts[0] : Obj(comb == "and" ? "$and" : "$or", Array(parts)), Condition);
        return rails.WhenTrue();
    }

    // ---------------------------------------------------------------------
    // OData
    // ---------------------------------------------------------------------

    private static string ODataString(object? v) => "'" + AsText(v).Replace("'", "''") + "'";

    /// <summary>The filter as an OData <c>$filter</c> expression. An empty filter is the empty string.</summary>
    public static string ToOData(FilterGroup group, IReadOnlyList<FilterField> fields)
    {
        if (Normalise(group, fields) is not { } tree) return "";
        var byId = fields.ToDictionary(f => f.Id);
        // OData answers `eq`, `ne`, `in` and the ordering comparisons for a null, but a string function of one is null, and so is
        // its `not`. A negative condition says `eq null or`, and under a `not` (`negated`) a string match says `ne null and`.
        string Rule(FilterRule r, bool negated)
        {
            var field = byId[r.Field];
            var name = field.Column ?? field.Id;
            var type = field.Type;
            string Lit(object? v) => type is FilterFieldType.Number or FilterFieldType.Date ? AsText(v) : ODataString(v);
            var v = r.Value;
            string List() => string.Join(",", (AsList(v) ?? Array.Empty<string>()).Select(x => Lit(x)));
            string OrMissing(string x) => $"({name} eq null or {x})";
            string Present(string x) => negated ? $"({name} ne null and {x})" : x;
            return r.Operator switch
            {
                "contains" => Present($"contains(tolower({name}),tolower({ODataString(v)}))"),
                "not-contains" => OrMissing($"not contains(tolower({name}),tolower({ODataString(v)}))"),
                "starts-with" => Present($"startswith(tolower({name}),tolower({ODataString(v)}))"),
                "ends-with" => Present($"endswith(tolower({name}),tolower({ODataString(v)}))"),
                "equals" => $"{name} eq {Lit(v)}",
                "not-equals" => $"{name} ne {Lit(v)}",
                "gt" => $"{name} gt {Lit(v)}",
                "gte" => $"{name} ge {Lit(v)}",
                "lt" => $"{name} lt {Lit(v)}",
                "lte" => $"{name} le {Lit(v)}",
                "between" => $"({name} ge {Lit(v)} and {name} le {Lit(r.Value2)})",
                "not-between" => OrMissing($"{name} lt {Lit(v)} or {name} gt {Lit(r.Value2)}"),
                "in" => $"{name} in ({List()})",
                "not-in" => $"not ({name} in ({List()}))",
                "is-empty" => type is FilterFieldType.Text or FilterFieldType.PartialDate ? $"({name} eq null or {name} eq '')" : $"{name} eq null",
                "is-not-empty" => type is FilterFieldType.Text or FilterFieldType.PartialDate ? $"({name} ne null and {name} ne '')" : $"{name} ne null",
                "is-true" => $"{name} eq true",
                "is-false" => $"{name} eq false",
                _ => throw new FilterException($"unknown operator: {r.Operator}"),
            };
        }
        string Write(FilterGroup g, bool top, bool negated)
        {
            var under = negated || g.Not;
            var parts = g.Children.Select(c => c is FilterRule r ? Rule(r, under) : Write((FilterGroup)c, false, under)).ToList();
            var joined = string.Join(g.Combinator == "and" ? " and " : " or ", parts);
            if (g.Not) return $"not ({joined})";
            return parts.Count > 1 && !top ? $"({joined})" : joined;
        }
        if (!HasPartialComparison(tree, byId)) return Write(tree, true, false);
        string Condition(PartialDateCondition c, FilterField field)
        {
            var name = field.Column ?? field.Id;
            switch (c)
            {
                case BlankCondition: return $"({name} eq null or {name} eq '')";
                case AtomCondition { Atom: var a }:
                    var op = a.Relations switch { "<" => "lt", ">" => "gt", "=" => "eq", "<=" => "le", ">=" => "ge", "<>" => "ne", _ => throw new FilterException("not a partial-date relation") };
                    return $"(length({name}) eq {a.Length} and {name} {op} {ODataString(a.Key)})";
                default:
                    var any = c is AnyCondition;
                    var items = c is AnyCondition ac ? ac.Items : ((AllCondition)c).Items;
                    var parts = items.Select(x => Condition(x, field)).ToList();
                    return parts.Count == 1 ? parts[0] : "(" + string.Join(any ? " or " : " and ", parts) + ")";
            }
        }
        var rails = WriteRails<string>(tree, byId, r => Rule(r, true), g => Write(g, false, true), x => $"not ({x})",
            (parts, comb) => parts.Count == 1 ? parts[0] : "(" + string.Join(comb == "and" ? " and " : " or ", parts) + ")", Condition);
        return rails.WhenTrue();
    }

    // ---------------------------------------------------------------------
    // One call for display
    // ---------------------------------------------------------------------

    private static readonly JsonSerializerOptions Pretty = new() { WriteIndented = true, Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

    /// <summary>The filter as text in <paramref name="format"/>, for showing or copying. SQL shows its values inline (display only).</summary>
    public static string FormatFilter(FilterGroup group, IReadOnlyList<FilterField> fields, FilterOutputFormat format, SqlDialect dialect = SqlDialect.Ansi)
        => format switch
        {
            FilterOutputFormat.Json => (ToJson(group, fields) is { } json ? json.ToJsonString(Pretty) : "null"),
            FilterOutputFormat.Sql => ToSql(group, fields, dialect, inline: true).Sql,
            FilterOutputFormat.Mongo => ToMongo(group, fields).ToJsonString(Pretty),
            _ => ToOData(group, fields),
        };
}
