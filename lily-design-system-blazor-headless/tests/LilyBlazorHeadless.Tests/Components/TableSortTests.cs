using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Sorting on the five table header cells: aria-sort and data-sort-order, and a button when OnSort is given.
public class TableSortTests : BunitContext
{
    public static TheoryData<Type, string> Headers => new()
    {
        { typeof(TableTH), "table-th" },
        { typeof(DataTableTH), "data-table-th" },
        { typeof(CalendarTableTH), "calendar-table-th" },
        { typeof(KanbanTableTH), "kanban-table-th" },
        { typeof(GanttTableTH), "gantt-table-th" },
    };

    [Theory]
    [MemberData(nameof(Headers))]
    public void SortsOnlyWhenAsked(Type header, string cls)
    {
        var asked = new List<string>();
        IRenderedComponent<DynamicComponent> Draw(Dictionary<string, object> parameters) =>
            Render<DynamicComponent>(p => p.Add(c => c.Type, header).Add(c => c.Parameters, parameters));

        var plain = Draw(new()).Find("th");
        Assert.False(plain.HasAttribute("aria-sort"));
        Assert.Empty(plain.QuerySelectorAll("button"));

        var marked = Draw(new() { ["Sort"] = "descending", ["SortOrder"] = 2 }).Find("th");
        Assert.Equal("descending", marked.GetAttribute("aria-sort"));
        Assert.Equal("2", marked.GetAttribute("data-sort-order"));
        Assert.Empty(marked.QuerySelectorAll("button"));

        var onSort = EventCallback.Factory.Create<string>(this, asked.Add);
        Assert.Equal("none", Draw(new() { ["OnSort"] = onSort }).Find("th").GetAttribute("aria-sort"));
        foreach (var sort in new[] { "none", "ascending", "descending" })
        {
            var button = Draw(new() { ["Sort"] = sort, ["OnSort"] = onSort }).Find("button");
            Assert.Equal(cls + "-sort-button", button.GetAttribute("class"));
            button.Click();
        }
        Assert.Equal(new[] { "ascending", "descending", "none" }, asked);
    }
}
