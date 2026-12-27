using Microsoft.Maui;
using Microsoft.Maui.Controls;
using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui;

/// <summary>
/// NestNav (components/nest-nav): one level of a hierarchy shown at a time, with a way back. Put one <see cref="NestList"/>
/// in it; each <see cref="NestListItem"/> holds a link, a <see cref="NestBackButton"/>, or a <see cref="NestButton"/> and the
/// <see cref="NestList"/> it opens. The same contract as the web catalogs: only the deepest open level is shown, and focus
/// moves only after a press, into the opened level (its back button) or back to the button that opened it. Setting
/// <see cref="Path"/> moves no focus. A path naming a row that is not there shows the deepest level that is, and is kept.
/// No words, Back handling, history or animation: the app names everything, handles the system Back if it should go up a
/// level, and can animate on a change of <see cref="Path"/>. Style hooks: <c>nest-nav</c>, <c>nest-list</c>,
/// <c>nest-list-item</c>, <c>nest-button</c>, <c>nest-back-button</c>.
/// </summary>
public class NestNav : VerticalStackLayout
{
    /// <summary>The navigation's name as a group, in the app's language.</summary>
    public static readonly BindableProperty LabelProperty = BindableProperty.Create(
        nameof(Label), typeof(string), typeof(NestNav), string.Empty, propertyChanged: (b, _, _) => ((NestNav)b).Update());

    /// <summary>The open rows' values, top level first. The app's to read and set.</summary>
    public static readonly BindableProperty PathProperty = BindableProperty.Create(
        nameof(Path), typeof(IReadOnlyList<string>), typeof(NestNav), Array.Empty<string>(), BindingMode.TwoWay,
        propertyChanged: (b, _, _) => ((NestNav)b).Update());

    private IReadOnlyList<string> shown = [];

    /// <summary>Creates a navigation at its top level.</summary>
    public NestNav()
    {
        StyleClass = ["nest-nav"];
        DescendantAdded += (_, _) => Update();
        DescendantRemoved += (_, _) => Update();
        Update();
    }

    /// <inheritdoc cref="LabelProperty"/>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <inheritdoc cref="PathProperty"/>
    public IReadOnlyList<string> Path { get => (IReadOnlyList<string>)GetValue(PathProperty); set => SetValue(PathProperty, value); }

    /// <summary>The path shown: <see cref="Path"/>, as far as its rows exist.</summary>
    public IReadOnlyList<string> ShownPath => shown;

    /// <summary>The control the last press sent focus to, for tests and for the app's own focus handling.</summary>
    public View? FocusTarget { get; private set; }

    /// <summary>A button was pressed: show <paramref name="next"/>, then move focus to what <paramref name="target"/> finds.</summary>
    internal void Go(IReadOnlyList<string> next, Func<IView, bool> target)
    {
        Path = next;
        FocusTarget = Parts(this).OfType<View>().FirstOrDefault(v => v.IsVisible && target(v));
        if (FocusTarget?.Handler is not null)
        {
            FocusTarget.Focus();
            FocusTarget.SetSemanticFocus();
        }
    }

    private static IEnumerable<IView> Parts(IVisualTreeElement element)
    {
        foreach (var child in element.GetVisualChildren())
        {
            if (child is IView view) yield return view;
            foreach (var deeper in Parts(child)) yield return deeper;
        }
    }

    // A bound label or row name can change while the element stays in the tree.
    internal static void PartChanged(BindableObject part, object? oldValue, object? newValue)
    {
        for (var parent = ((Element)part).Parent; parent is not null; parent = parent.Parent)
        {
            if (parent is not NestNav nav) continue;
            nav.Update();
            break;
        }
    }

    private void Update()
    {
        var known = new HashSet<string>();
        Collect(this, [], known);
        shown = LilySemantics.NestShownPath(Path ?? [], known);
        Apply(this, [], null);
        SemanticProperties.SetDescription(this, Label);
    }

    private static void Collect(IVisualTreeElement element, IReadOnlyList<string> level, HashSet<string> known)
    {
        foreach (var child in element.GetVisualChildren())
        {
            if (child is NestListItem { Value: { } value } item)
            {
                IReadOnlyList<string> row = [.. level, value];
                known.Add(LilySemantics.NestKey(row));
                Collect(item, row, known);
            }
            else
            {
                Collect(child, level, known);
            }
        }
    }

    // level: the values naming the level this element is in; row: the enclosing item's own values, when it has a value.
    private void Apply(IVisualTreeElement element, IReadOnlyList<string> level, IReadOnlyList<string>? row)
    {
        foreach (var child in element.GetVisualChildren())
        {
            switch (child)
            {
                case NestList list:
                    var listLevel = row ?? [];
                    list.IsVisible = LilySemantics.NestLevelOpen(listLevel, shown);
                    SemanticProperties.SetDescription(list, shown.SequenceEqual(listLevel) ? list.Label : null);
                    Apply(list, listLevel, null);
                    break;
                case NestListItem item:
                    item.IsVisible = LilySemantics.NestRow(level, item.Value, shown) != NestRowState.Hidden;
                    Apply(item, level, item.Value is { } value ? [.. level, value] : null);
                    break;
                case NestButton button:
                    button.Nav = this;
                    button.Row = row;
                    button.IsVisible = row is not null && shown.SequenceEqual(level);
                    break;
                case NestBackButton back:
                    back.Nav = this;
                    back.Level = level;
                    back.IsVisible = level.Count > 0 && shown.SequenceEqual(level);
                    break;
                default:
                    Apply(child, level, row);
                    break;
            }
        }
    }
}

/// <summary>NestList (components/nest-list): one level of a <see cref="NestNav"/>. Add <see cref="NestListItem"/>s.</summary>
public class NestList : VerticalStackLayout
{
    /// <summary>This level's name, in the app's language; optional for the top level.</summary>
    public static readonly BindableProperty LabelProperty = BindableProperty.Create(
        nameof(Label), typeof(string), typeof(NestList), null, propertyChanged: NestNav.PartChanged);

    /// <summary>Creates a level.</summary>
    public NestList() => StyleClass = ["nest-list"];

    /// <inheritdoc cref="LabelProperty"/>
    public string? Label { get => (string?)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }
}

/// <summary>
/// NestListItem (components/nest-list-item): one row of a <see cref="NestList"/>: a link, a <see cref="NestBackButton"/>, or a
/// <see cref="NestButton"/> and the <see cref="NestList"/> it opens. A row that opens a level has a <see cref="Value"/>.
/// </summary>
public class NestListItem : VerticalStackLayout
{
    /// <summary>The row's name in the path. Required for a row that opens a level.</summary>
    public static readonly BindableProperty ValueProperty = BindableProperty.Create(
        nameof(Value), typeof(string), typeof(NestListItem), null, propertyChanged: NestNav.PartChanged);

    /// <summary>Creates a row.</summary>
    public NestListItem() => StyleClass = ["nest-list-item"];

    /// <inheritdoc cref="ValueProperty"/>
    public string? Value { get => (string?)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }
}

/// <summary>
/// NestButton (components/nest-button): opens the <see cref="NestList"/> in its row, and focus goes to that level's
/// <see cref="NestBackButton"/>. Its <c>Text</c> is the app's words, naming the level it opens.
/// </summary>
public class NestButton : Button
{
    /// <summary>Creates a button; set <c>Text</c>.</summary>
    public NestButton()
    {
        StyleClass = ["nest-button"];
        LineBreakMode = LineBreakMode.WordWrap;
        Clicked += (_, _) =>
        {
            if (Nav is null || Row is null) return;
            var row = Row;
            Nav.Go(row, v => v is NestBackButton back && back.Level.SequenceEqual(row));
        };
    }

    internal NestNav? Nav { get; set; }

    internal IReadOnlyList<string>? Row { get; set; }
}

/// <summary>
/// NestBackButton (components/nest-back-button): goes one level up, and focus goes back to the button that opened the level.
/// Hidden in the top level. Its <c>Text</c> is the visible words; <see cref="Label"/> is the spoken name when they do not say
/// where it goes ("Back to all services").
/// </summary>
public class NestBackButton : Button
{
    /// <summary>The spoken name, in the app's language, when the visible words do not say where the button goes.</summary>
    public static readonly BindableProperty LabelProperty = BindableProperty.Create(
        nameof(Label), typeof(string), typeof(NestBackButton), null,
        propertyChanged: (b, _, n) => SemanticProperties.SetDescription((NestBackButton)b, n as string));

    /// <summary>Creates a back button; set <c>Text</c>.</summary>
    public NestBackButton()
    {
        StyleClass = ["nest-back-button"];
        LineBreakMode = LineBreakMode.WordWrap;
        Clicked += (_, _) =>
        {
            if (Nav is null || Level.Count == 0) return;
            var level = Level;
            Nav.Go(level.Take(level.Count - 1).ToArray(), v => v is NestButton button && button.Row is { } row && row.SequenceEqual(level));
        };
    }

    /// <inheritdoc cref="LabelProperty"/>
    public string? Label { get => (string?)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    internal NestNav? Nav { get; set; }

    internal IReadOnlyList<string> Level { get; set; } = [];
}
