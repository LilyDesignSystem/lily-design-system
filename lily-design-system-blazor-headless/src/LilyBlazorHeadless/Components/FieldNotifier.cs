using System.Linq.Expressions;
using Microsoft.AspNetCore.Components.Forms;

namespace LilyBlazorHeadless.Components;

/// <summary>
/// Tells the surrounding <c>EditForm</c> that a bound value changed, as Blazor's own <c>InputBase</c> does, so that
/// <c>ValidationMessage</c>, <c>ValidationSummary</c> and <c>EditContext.IsModified</c> follow what the person typed.
/// Outside a form, or when the value was not bound with <c>@bind-…</c>, there is nothing to tell.
/// </summary>
internal static class FieldNotifier
{
    public static void NotifyField<T>(this EditContext? context, Expression<Func<T>>? accessor)
    {
        if (context is not null && accessor is not null) context.NotifyFieldChanged(FieldIdentifier.Create(accessor));
    }
}
