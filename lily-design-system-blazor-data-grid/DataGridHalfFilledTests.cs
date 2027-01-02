// A half-filled number reaches .NET as blank. Committing it must not erase the value the row holds.

using System;
using System.Collections.Generic;
using Bunit;
using LilyBlazorHeadless.Components;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DataGridHalfFilledTests : BunitContext
{
    private readonly List<DataGridCellEdit> _made = new();
    private readonly BunitJSModuleInterop _dom;

    public DataGridHalfFilledTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        _dom = JSInterop.SetupModule(DataGrid.ModulePath);
        _dom.Mode = JSRuntimeMode.Loose;
    }

    [Theory]
    [InlineData(true, 0)]
    [InlineData(false, 1)]
    public void A_blank_number_is_saved_only_when_the_box_is_not_half_filled(bool halfFilled, int saved)
    {
        _dom.Setup<bool>("isHalfFilled", _ => true).SetResult(halfFilled);
        var cut = Render<DataGrid>(p => p
            .Add(g => g.Label, "G")
            .Add(g => g.Columns, new[] { new DataGridColumn { Id = "dose", Header = "Dose", Editable = true, Editor = DataGridEditor.Number } })
            .Add(g => g.Rows, new[] { new DataGridRow { ["id"] = "1", ["dose"] = 12 } })
            .Add(g => g.OnCellEdit, (DataGridCellEdit e) => _made.Add(e)));
        cut.Find(".data-table-body [data-row='0']").DoubleClick();
        cut.Find(".data-grid-cell-editor").Input("");
        cut.Find(".data-grid-cell-editor").KeyDown(new KeyboardEventArgs { Key = "Enter" });

        Assert.Equal(saved, _made.Count);
        if (halfFilled) Assert.Equal("true", cut.Find(".data-grid-cell-editor").GetAttribute("aria-invalid"));
    }
}
