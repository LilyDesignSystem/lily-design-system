using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class RepeatableFieldsetTests : TestContext
{
    public RepeatableFieldsetTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private sealed class Medicine { public string Name { get; set; } = ""; }

    private IRenderedComponent<RepeatableFieldset<Medicine>> Make(List<Medicine> items, int min = 0, int? max = null, Action<IReadOnlyList<Medicine>>? changed = null, bool announce = true) =>
        RenderComponent<RepeatableFieldset<Medicine>>(p => p
            .Add(x => x.Legend, "Medicines")
            .Add(x => x.Items, items)
            .Add(x => x.ItemsChanged, EventCallback.Factory.Create<IReadOnlyList<Medicine>>(this, next => changed?.Invoke(next)))
            .Add(x => x.NewItem, () => new Medicine())
            .Add(x => x.ItemLegend, n => $"Medicine {n}")
            .Add(x => x.AddLabel, "Add another medicine")
            .Add(x => x.RemoveLabel, n => $"Remove medicine {n}")
            .Add(x => x.AddedLabel, announce ? n => $"Medicine {n} added" : null)
            .Add(x => x.RemovedLabel, announce ? n => $"Medicine {n} removed" : null)
            .Add(x => x.Min, min)
            .Add(x => x.Max, max)
            .Add(x => x.ItemTemplate, ctx => builder =>
            {
                builder.OpenElement(0, "input");
                builder.AddAttribute(1, "value", ctx.Item.Name);
                builder.CloseElement();
            }));

    private static string[] Legends(IRenderedComponent<RepeatableFieldset<Medicine>> cut) =>
        cut.FindAll(".repeatable-fieldset-item > legend").Select(l => l.TextContent).ToArray();

    [Fact]
    public void A_factory_replacing_an_item_in_place_supersedes_the_pending_add()
    {
        var rows = new List<Medicine> { new() { Name = "A" } };
        var changes = 0;
        var cut = Make(rows, max: 2, changed: _ => changes++);
        cut.SetParametersAndRender(p => p.Add(x => x.NewItem, () =>
        {
            rows[0] = new Medicine { Name = "B" };
            return new Medicine { Name = "stale" };
        }));
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(0, changes);
        Assert.Equal("B", Assert.Single(cut.Instance.Items).Name);
        Assert.Empty(cut.Find("[role=status]").TextContent);
    }

    [Fact]
    public void Repeated_blank_values_have_distinct_rows_and_focus_targets()
    {
        var cut = RenderComponent<RepeatableFieldset<string>>(p => p
            .Add(x => x.Legend, "Rows")
            .Add(x => x.Items, new[] { "", "" })
            .Add(x => x.NewItem, () => "")
            .Add(x => x.ItemLegend, n => $"Row {n}")
            .Add(x => x.AddLabel, "Add")
            .Add(x => x.RemoveLabel, n => $"Remove {n}")
            .Add(x => x.ItemTemplate, ctx => builder => builder.AddContent(0, ctx.Item)));
        // bUnit only populates the reference on the render that first captures it.
        var addId = cut.Find(".repeatable-fieldset-add").GetAttribute("blazor:elementReference");
        cut.Find(".repeatable-fieldset-add").Click();
        var rows = cut.FindAll(".repeatable-fieldset-item");
        Assert.Equal(3, rows.Count);
        JSInterop.Invocations.Last(i => i.Identifier == "Blazor._internal.domWrapper.focus").Arguments[0]
            .ShouldBeElementReferenceTo(rows[2]);
        cut.FindAll(".repeatable-fieldset-remove")[1].Click();
        Assert.Equal(2, cut.FindAll(".repeatable-fieldset-item").Count);
        var focus = JSInterop.Invocations.Last(i => i.Identifier == "Blazor._internal.domWrapper.focus");
        Assert.Equal(addId, Assert.IsType<ElementReference>(focus.Arguments[0]).Id);
    }

    [Fact]
    public void A_stale_remove_does_not_delete_a_replacement_or_emit_a_change()
    {
        var rows = new List<Medicine> { new(), new() };
        var calls = 0;
        var cut = Make(rows, changed: _ => calls++);
        rows[0] = new Medicine { Name = "Replacement" };
        cut.Find(".repeatable-fieldset-remove").Click();
        Assert.Equal(0, calls);
        Assert.Equal(2, Legends(cut).Length);
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void The_last_available_row_can_be_added_only_once()
    {
        var calls = 0;
        var cut = Make([new()], max: 2, changed: _ => calls++);
        var add = cut.Find(".repeatable-fieldset-add");
        add.Click();
        Assert.True(add.HasAttribute("disabled"));
        add.TriggerEvent("onclick", new Microsoft.AspNetCore.Components.Web.MouseEventArgs());
        Assert.Equal(1, calls);
        Assert.Equal(2, Legends(cut).Length);
        Assert.Single(JSInterop.Invocations);
    }

    [Fact]
    public void An_add_from_an_older_render_cannot_overwrite_a_parent_edit()
    {
        var rows = new List<Medicine> { new() };
        var calls = 0;
        var cut = Make(rows, max: 3, changed: _ => calls++);
        rows.Add(new Medicine { Name = "Parent" });
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(0, calls);
        Assert.Equal(2, Legends(cut).Length);
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void An_item_factory_that_updates_the_source_cancels_the_add()
    {
        var rows = new List<Medicine> { new() };
        var calls = 0;
        var cut = Make(rows, changed: _ => calls++);
        cut.SetParametersAndRender(p => p.Add(x => x.NewItem, () =>
        {
            rows.Clear();
            return new Medicine();
        }));
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(0, calls);
        Assert.Empty(Legends(cut));
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void A_row_discarded_by_the_add_callback_is_neither_announced_nor_focused()
    {
        var cut = Make([new()]);
        cut.SetParametersAndRender(p => p.Add(x => x.OnAdd, (int index) =>
            ((List<Medicine>)cut.Instance.Items).RemoveAt(index)));
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Single(Legends(cut));
        Assert.Empty(cut.Find("[role=status]").TextContent);
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void A_parent_that_changes_the_emitted_list_cannot_invalidate_the_reported_index()
    {
        int? added = null;
        var cut = Make([new()], changed: next => ((List<Medicine>)next).Clear());
        cut.SetParametersAndRender(p => p.Add(x => x.OnAdd, (int index) => added = index));
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(1, added);
        Assert.Empty(JSInterop.Invocations);
        Assert.Empty(cut.Find("[role=status]").TextContent);
    }

    [Fact]
    public void Add_appends_an_item_renumbers_and_announces()
    {
        IReadOnlyList<Medicine>? changed = null;
        var cut = Make([new() { Name = "Aspirin" }], changed: next => changed = next);
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(2, changed!.Count);
        Assert.Equal(new[] { "Medicine 1", "Medicine 2" }, Legends(cut));
        Assert.Equal("Medicine 2 added", cut.Find("[role=status]").TextContent);
    }

    [Fact]
    public void Remove_takes_out_that_item_and_keeps_the_others()
    {
        IReadOnlyList<Medicine>? changed = null;
        var cut = Make([new() { Name = "Aspirin" }, new() { Name = "Metformin" }, new() { Name = "Ramipril" }], changed: next => changed = next);
        cut.FindAll(".repeatable-fieldset-remove")[1].Click();
        Assert.Equal(new[] { "Aspirin", "Ramipril" }, changed!.Select(m => m.Name).ToArray());
        Assert.Equal(new[] { "Medicine 1", "Medicine 2" }, Legends(cut));
        Assert.Equal("Medicine 2 removed", cut.Find("[role=status]").TextContent);
    }

    [Fact]
    public void Min_leaves_out_the_remove_buttons_and_max_disables_add()
    {
        var cut = Make([new() { Name = "Aspirin" }], min: 1, max: 1);
        Assert.Empty(cut.FindAll(".repeatable-fieldset-remove"));
        Assert.True(cut.Find(".repeatable-fieldset-add").HasAttribute("disabled"));
    }

    [Fact]
    public void Without_added_and_removed_labels_there_is_no_status_and_adding_still_works()
    {
        IReadOnlyList<Medicine>? changed = null;
        var cut = Make([new() { Name = "Aspirin" }], changed: next => changed = next, announce: false);
        Assert.Empty(cut.FindAll("[role=status]"));
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(2, changed!.Count);
        Assert.Empty(cut.FindAll("[role=status]"));
    }

    // P49-T15: Svelte's onAdd and onRemove, each with the item's index.
    [Fact]
    public void OnAdd_and_OnRemove_report_the_index()
    {
        int? added = null, removed = null;
        IReadOnlyList<Medicine> items = new List<Medicine> { new(), new() };
        var cut = RenderComponent<RepeatableFieldset<Medicine>>(p => p
            .Add(x => x.Legend, "Medicines")
            .Add(x => x.Items, items)
            .Add(x => x.NewItem, () => new Medicine())
            .Add(x => x.ItemLegend, n => $"Medicine {n}")
            .Add(x => x.AddLabel, "Add another medicine")
            .Add(x => x.RemoveLabel, n => $"Remove medicine {n}")
            .Add(x => x.OnAdd, (int i) => added = i)
            .Add(x => x.OnRemove, (int i) => removed = i)
            .Add(x => x.ItemTemplate, ctx => builder => builder.AddContent(0, "fields")));
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(2, added);
        cut.FindAll(".repeatable-fieldset-remove")[0].Click();
        Assert.Equal(0, removed);
    }
}
