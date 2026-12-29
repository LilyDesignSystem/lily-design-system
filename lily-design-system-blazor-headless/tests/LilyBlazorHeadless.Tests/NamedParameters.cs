using Bunit;
using Microsoft.AspNetCore.Components;

namespace LilyBlazorHeadless.Tests;

// bUnit 2 made ComponentParameter internal. A test that only knows a parameter's name sets it through here: a declared
// parameter is set, and any other name is passed through as an unmatched attribute.
internal static class Named
{
    public static Action<ComponentParameterCollectionBuilder<T>> Parameters<T>(params (string Name, object? Value)[] parameters)
        where T : IComponent =>
        builder =>
        {
            foreach (var (name, value) in parameters)
                if (!builder.TryAdd(name, value)) builder.AddUnmatched(name, value);
        };
}
