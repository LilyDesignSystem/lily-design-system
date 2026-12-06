using Microsoft.Maui.Controls;
using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui;

/// <summary>
/// RailNav (components/rail-nav): a named navigation rail that folds to icons and expands again. The fold button is the same
/// button in both states, so focus stays on it; its words are the app's (<see cref="ExpandLabel"/>, <see cref="CollapseLabel"/>).
/// Add <see cref="RailLink"/>s to its Children. No routing, breakpoint or storage: the app owns <see cref="IsExpanded"/>.
/// Style hooks: <c>rail-nav</c>, <c>rail-nav-toggle</c>.
/// </summary>
public class RailNav : VerticalStackLayout
{
    /// <summary>The rail's name as a group, in the app's language.</summary>
    public static readonly BindableProperty LabelProperty = BindableProperty.Create(
        nameof(Label), typeof(string), typeof(RailNav), string.Empty, propertyChanged: (b, _, _) => ((RailNav)b).Update());

    /// <summary>Whether the rail shows its labels. The app's to read and set.</summary>
    public static readonly BindableProperty IsExpandedProperty = BindableProperty.Create(
        nameof(IsExpanded), typeof(bool), typeof(RailNav), true, BindingMode.TwoWay, propertyChanged: (b, _, _) => ((RailNav)b).Update());

    /// <summary>False shows no fold button, for a rail inside a drawer.</summary>
    public static readonly BindableProperty IsCollapsibleProperty = BindableProperty.Create(
        nameof(IsCollapsible), typeof(bool), typeof(RailNav), true, propertyChanged: (b, _, _) => ((RailNav)b).Update());

    /// <summary>The fold button's words while compact. Required while collapsible: Lily has no default words.</summary>
    public static readonly BindableProperty ExpandLabelProperty = BindableProperty.Create(
        nameof(ExpandLabel), typeof(string), typeof(RailNav), string.Empty, propertyChanged: (b, _, _) => ((RailNav)b).Update());

    /// <summary>The fold button's words while expanded.</summary>
    public static readonly BindableProperty CollapseLabelProperty = BindableProperty.Create(
        nameof(CollapseLabel), typeof(string), typeof(RailNav), string.Empty, propertyChanged: (b, _, _) => ((RailNav)b).Update());

    private readonly Button toggle = new() { StyleClass = ["rail-nav-toggle"], LineBreakMode = LineBreakMode.WordWrap };

    /// <summary>Creates an expanded, collapsible rail.</summary>
    public RailNav()
    {
        StyleClass = ["rail-nav"];
        toggle.Clicked += (_, _) => IsExpanded = !IsExpanded;
        Children.Add(toggle);
        ChildAdded += (_, e) => { if (e.Element is RailLink link) link.IsExpanded = IsExpanded; };
        Update();
    }

    /// <inheritdoc cref="LabelProperty"/>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <inheritdoc cref="IsExpandedProperty"/>
    public bool IsExpanded { get => (bool)GetValue(IsExpandedProperty); set => SetValue(IsExpandedProperty, value); }

    /// <inheritdoc cref="IsCollapsibleProperty"/>
    public bool IsCollapsible { get => (bool)GetValue(IsCollapsibleProperty); set => SetValue(IsCollapsibleProperty, value); }

    /// <inheritdoc cref="ExpandLabelProperty"/>
    public string ExpandLabel { get => (string)GetValue(ExpandLabelProperty); set => SetValue(ExpandLabelProperty, value); }

    /// <inheritdoc cref="CollapseLabelProperty"/>
    public string CollapseLabel { get => (string)GetValue(CollapseLabelProperty); set => SetValue(CollapseLabelProperty, value); }

    /// <summary>The fold button, for tests and for the app's focus handling.</summary>
    public Button Toggle => toggle;

    private void Update()
    {
        var words = LilySemantics.RailToggleLabel(IsExpanded, ExpandLabel, CollapseLabel);
        toggle.Text = words;
        toggle.IsVisible = IsCollapsible;
        SemanticProperties.SetDescription(toggle, words);
        Lily.OneStop(this, Label);
        foreach (var link in Children.OfType<RailLink>()) link.IsExpanded = IsExpanded;
    }
}
