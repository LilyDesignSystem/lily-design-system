// value= with @oninput makes Blazor write the value back into the box while the person types. A half-typed number or date
// reads as "", so that write wipes the box. @bind-value:get/set/event does not write back. bUnit cannot see this.

using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using Xunit;

namespace LilyBlazorHeadless.Tests;

public class TypedInputBindingTests
{
    private static string Root()
    {
        var dir = new DirectoryInfo(System.AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "components.tsv"))) dir = dir.Parent;
        Assert.NotNull(dir);
        return dir!.FullName;
    }

    [Fact]
    public void No_number_or_date_input_is_written_back_while_typed_in()
    {
        var wrong = Directory.GetDirectories(Root(), "lily-design-system-blazor-*")
            .SelectMany(d => Directory.GetFiles(d, "*.razor", SearchOption.AllDirectories))
            .Where(f => !f.Contains(Path.DirectorySeparatorChar + "obj" + Path.DirectorySeparatorChar)
                && !f.Contains(Path.DirectorySeparatorChar + "examples" + Path.DirectorySeparatorChar))
            .Where(f => Regex.Matches(File.ReadAllText(f), "<input\\b(?:\"[^\"]*\"|[^>\"])*>")
                .Select(m => m.Value)
                .Any(tag => Regex.IsMatch(tag, "\\stype=\"[^\\n]*?(number|date|time|month|week|inputType)")
                    && tag.Contains("@oninput=") && Regex.IsMatch(tag, "\\svalue=")))
            .Select(Path.GetFileName)
            .ToList();
        Assert.Empty(wrong);
    }
}
