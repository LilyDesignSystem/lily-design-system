using Microsoft.Maui.Controls;
using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui;

/// <summary>
/// RailLink (components/rail-link): one destination in a <see cref="RailNav"/>. Its spoken name is the full label in both
/// states, with the app's words for "current page" after it when <see cref="IsCurrent"/>; MAUI has no selected state, so
/// there is no other way to say it. Expanded it shows the label; compact it shows <see cref="Initials"/> or the icon. The app
/// opens the destination from <c>Clicked</c> or <c>Command</c>. Style hooks: <c>rail-link</c>, <c>rail-link-current</c>.
/// </summary>
public class RailLink : Button
{
    /// <summary>The destination's full name, in the app's language.</summary>
    public static readonly BindableProperty LabelProperty = BindableProperty.Create(
        nameof(Label), typeof(string), typeof(RailLink), string.Empty, propertyChanged: (b, _, _) => ((RailLink)b).Update());

    /// <summary>Shown as the icon when there is no <see cref="Button.ImageSource"/>, decorative.</summary>
    public static readonly BindableProperty InitialsProperty = BindableProperty.Create(
        nameof(Initials), typeof(string), typeof(RailLink), null, propertyChanged: (b, _, _) => ((RailLink)b).Update());

    /// <summary>This is the current page.</summary>
    public static readonly BindableProperty IsCurrentProperty = BindableProperty.Create(
        nameof(IsCurrent), typeof(bool), typeof(RailLink), false, propertyChanged: (b, _, _) => ((RailLink)b).Update());

    /// <summary>The app's words for "current page", spoken after the label when <see cref="IsCurrent"/>.</summary>
    public static readonly BindableProperty CurrentLabelProperty = BindableProperty.Create(
        nameof(CurrentLabel), typeof(string), typeof(RailLink), null, propertyChanged: (b, _, _) => ((RailLink)b).Update());

    /// <summary>Whether the label is shown. Set by the enclosing <see cref="RailNav"/>; true outside one.</summary>
    public static readonly BindableProperty IsExpandedProperty = BindableProperty.Create(
        nameof(IsExpanded), typeof(bool), typeof(RailLink), true, propertyChanged: (b, _, _) => ((RailLink)b).Update());

    /// <summary>Creates a link; set <see cref="Label"/>.</summary>
    public RailLink()
    {
        LineBreakMode = LineBreakMode.WordWrap;
        Update();
    }

    /// <inheritdoc cref="LabelProperty"/>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <inheritdoc cref="InitialsProperty"/>
    public string? Initials { get => (string?)GetValue(InitialsProperty); set => SetValue(InitialsProperty, value); }

    /// <inheritdoc cref="IsCurrentProperty"/>
    public bool IsCurrent { get => (bool)GetValue(IsCurrentProperty); set => SetValue(IsCurrentProperty, value); }

    /// <inheritdoc cref="CurrentLabelProperty"/>
    public string? CurrentLabel { get => (string?)GetValue(CurrentLabelProperty); set => SetValue(CurrentLabelProperty, value); }

    /// <inheritdoc cref="IsExpandedProperty"/>
    public bool IsExpanded { get => (bool)GetValue(IsExpandedProperty); set => SetValue(IsExpandedProperty, value); }

    private void Update()
    {
        Text = IsExpanded ? Label : Initials ?? string.Empty;
        StyleClass = IsCurrent ? ["rail-link", "rail-link-current"] : ["rail-link"];
        SemanticProperties.SetDescription(this, LilySemantics.RailLinkDescription(Label, IsCurrent, CurrentLabel));
    }
}
