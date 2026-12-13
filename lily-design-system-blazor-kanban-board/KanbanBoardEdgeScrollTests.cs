// Scrolling while dragging (tasks.md P81-T4): Blazor runs dragover on the server, so a board that can move cards attaches
// a browser module (KanbanBoard.razor.js, its scrolling generated from shared/drag-edge-scroll.ts) to its root element.

using System.Collections.Generic;
using System.Threading.Tasks;
using Bunit;
using Bunit.JSInterop;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class KanbanBoardEdgeScrollTests : TestContext
{
    private static readonly IReadOnlyList<KanbanColumn> Columns = new[]
    {
        new KanbanColumn { Id = "todo", Title = "To Do" },
        new KanbanColumn { Id = "done", Title = "Done" },
    };

    private static readonly IReadOnlyList<KanbanCard> Cards = new[]
    {
        new KanbanCard { Id = "c1", ColumnId = "todo", Title = "Write the report" },
    };

    private IRenderedComponent<KanbanBoard> Render(bool readOnly = false) =>
        RenderComponent<KanbanBoard>(p => p
            .Add(x => x.Label, "Sprint board")
            .Add(x => x.Columns, Columns)
            .Add(x => x.Cards, Cards)
            .Add(x => x.Readonly, readOnly));

    [Fact]
    public async Task A_board_that_can_move_cards_attaches_the_module_to_its_root_and_detaches_it_when_disposed()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(KanbanBoard.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        var cut = Render();
        var attach = Assert.Single(module.Invocations["attach"]);
        Assert.IsType<ElementReference>(attach.Arguments[0]);
        Assert.Empty(handle.Invocations["dispose"]);
        await cut.Instance.DisposeAsync();
        Assert.Single(handle.Invocations["dispose"]);
    }

    [Fact]
    public void A_read_only_board_attaches_nothing()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(KanbanBoard.ModulePath);
        Render(readOnly: true);
        Assert.Empty(module.Invocations["attach"]);
    }

    [Fact]
    public async Task With_nothing_set_up_for_the_module_the_board_still_renders_and_disposes()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var cut = Render();
        Assert.NotNull(cut.Find(".kanban-board"));
        await cut.Instance.DisposeAsync();
    }
}
