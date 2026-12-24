using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// The keys' default actions are cancelled in Autosuggest.razor.js (bUnit runs no JavaScript);
// tests/js/autosuggest.test.mjs tests it. The key logic is C# and tested here.
public class AutosuggestTests : TestContext
{
    private static readonly AutosuggestSuggestion[] Fruit =
    [
        new("apple", "Apple"),
        new("apricot", "Apricot"),
        new("avocado", "Avocado"),
    ];

    private readonly List<string> _selected = [];
    private readonly List<string> _typed = [];

    public AutosuggestTests()
    {
        var module = JSInterop.SetupModule(Autosuggest.ModulePath);
        module.SetupModule("attach", _ => true);
    }

    private IRenderedComponent<Autosuggest> Render(IReadOnlyList<AutosuggestSuggestion>? suggestions = null, string value = "") =>
        RenderComponent<Autosuggest>(p => p
            .Add(x => x.Label, "Fruit")
            .Add(x => x.Value, value)
            .Add(x => x.Suggestions, suggestions ?? Fruit)
            .Add(x => x.OnSelect, (string v) => _selected.Add(v))
            .Add(x => x.OnInput, (string v) => _typed.Add(v)));

    private static void Press(IRenderedComponent<Autosuggest> cut, string key) =>
        cut.Find("input").KeyDown(new KeyboardEventArgs { Key = key });

    private static int Active(IRenderedComponent<Autosuggest> cut)
    {
        var id = cut.Find("input").GetAttribute("aria-activedescendant");
        var options = cut.FindAll("[role=option]");
        for (var i = 0; i < options.Count; i++) if (options[i].Id == id) return i;
        return -1;
    }

    private static string? Expanded(IRenderedComponent<Autosuggest> cut) => cut.Find("input").GetAttribute("aria-expanded");

    [Fact]
    public async Task Reset_updates_the_binding_without_replaying_a_query_or_selection()
    {
        var changes = new List<string>();
        var cut = Render(value: "a");
        cut.SetParametersAndRender(p => p.Add(x => x.ValueChanged, (string v) => changes.Add(v)));
        cut.Find("input").Input("old");
        Press(cut, "ArrowDown");
        await cut.InvokeAsync(() => cut.Instance.OnFormReset("a"));
        Press(cut, "Enter");
        Assert.Equal(["old", "a"], changes);
        Assert.Equal(["old"], _typed);
        Assert.Empty(_selected);
        Assert.Equal("false", Expanded(cut));
        Assert.Equal(-1, Active(cut));
        Press(cut, "ArrowDown");
        Press(cut, "Enter");
        Assert.Equal(["apple"], _selected);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task A_reset_supersedes_a_query_or_choice_waiting_for_the_binding(bool choosing)
    {
        var started = new TaskCompletionSource();
        var done = new TaskCompletionSource();
        async Task Change(string value)
        {
            if (value == "initial") return;
            started.TrySetResult();
            await done.Task;
        }
        var cut = Render(value: "initial");
        cut.SetParametersAndRender(p => p.Add(x => x.ValueChanged,
            Microsoft.AspNetCore.Components.EventCallback.Factory.Create<string>(this, Change)));
        Press(cut, "ArrowDown");
        var pending = choosing
            ? cut.Find("input").KeyDownAsync(new KeyboardEventArgs { Key = "Enter" })
            : cut.Find("input").InputAsync(new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = "old" });
        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset("initial"));
        done.SetResult();
        await pending;
        Assert.Empty(_selected);
        Assert.Empty(_typed);
        Assert.Equal("initial", cut.Instance.Value);
    }

    [Fact]
    public void A_press_on_a_suggestion_the_page_has_already_removed_chooses_nothing()
    {
        var fruit = new List<AutosuggestSuggestion>(Fruit);
        var cut = Render(fruit);
        Press(cut, "ArrowDown");
        var last = cut.FindAll("[role=option]")[2];
        fruit.RemoveAt(2);
        last.Click();
        Assert.Empty(_selected);
    }

    [Fact]
    public void Reordered_results_keep_the_value_and_removed_results_cannot_be_chosen()
    {
        var cut = Render();
        Press(cut, "ArrowDown");
        cut.SetParametersAndRender(p => p.Add(x => x.Suggestions, [Fruit[1], Fruit[0]]));
        Assert.Equal(1, Active(cut));
        Press(cut, "Enter");
        Assert.Equal(["apple"], _selected);
        Press(cut, "ArrowDown");
        cut.SetParametersAndRender(p => p.Add(x => x.Suggestions, [Fruit[2]]));
        Assert.Equal(-1, Active(cut));
        Press(cut, "Enter");
        Assert.Equal(["apple"], _selected);
    }

    [Fact]
    public void Escape_withdraws_a_pending_request_before_results_arrive()
    {
        var cut = Render(suggestions: []);
        cut.Find("input").Input("ap");
        Press(cut, "Escape");
        cut.SetParametersAndRender(p => p.Add(x => x.Suggestions, Fruit));
        Assert.Equal("false", Expanded(cut));
    }

    [Fact]
    public void Composing_keys_leave_the_highlight_and_input_alone()
    {
        var cut = Render();
        Press(cut, "ArrowDown");
        Assert.Equal(0, Active(cut));
        foreach (var key in new[] { "ArrowDown", "Enter", "Escape" })
        {
            cut.Find("input").KeyDown(new KeyboardEventArgs { Key = key, IsComposing = true });
            Assert.Equal(0, Active(cut));
            Assert.Equal("true", Expanded(cut));
            Assert.Empty(_selected);
        }
    }

    [Fact]
    public void Renders_a_div_root_with_an_input_combobox_and_a_hidden_listbox()
    {
        var cut = RenderComponent<Autosuggest>(p => p
            .Add(x => x.Label, "Fruit")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find("div.autosuggest");
        Assert.Contains("extra", root.GetAttribute("class"));
        Assert.Equal("value", root.GetAttribute("data-test"));
        var input = cut.Find("input");
        Assert.Equal("combobox", input.GetAttribute("role"));
        Assert.Equal("Fruit", input.GetAttribute("aria-label"));
        Assert.Equal("list", input.GetAttribute("aria-autocomplete"));
        Assert.Equal("false", input.GetAttribute("aria-expanded"));
        var list = cut.Find("[role=listbox]");
        Assert.Equal(list.Id, input.GetAttribute("aria-controls"));
        Assert.True(list.HasAttribute("hidden"));
    }

    [Fact]
    public void Typing_reports_the_query_and_opens_the_list()
    {
        var cut = Render();
        cut.Find("input").Input("ap");
        Assert.Equal(["ap"], _typed);
        Assert.Equal("true", Expanded(cut));
        Assert.False(cut.Find("[role=listbox]").HasAttribute("hidden"));
        var empty = Render([]);
        empty.Find("input").Input("zz");
        Assert.Equal("false", Expanded(empty));
    }

    [Fact]
    public void Arrow_keys_move_the_highlight_wrapping()
    {
        var cut = Render();
        Press(cut, "ArrowDown");
        Assert.Equal("true", Expanded(cut));
        Assert.Equal(0, Active(cut));
        Assert.Equal("true", cut.FindAll("[role=option]")[0].GetAttribute("aria-selected"));
        Press(cut, "ArrowDown");
        Assert.Equal(1, Active(cut));
        Press(cut, "ArrowUp");
        Press(cut, "ArrowUp");
        Assert.Equal(2, Active(cut));
        Press(cut, "ArrowDown");
        Assert.Equal(0, Active(cut));
    }

    [Fact]
    public void Home_and_End_jump_to_the_first_and_last_option()
    {
        var cut = Render();
        Press(cut, "ArrowDown");
        Press(cut, "End");
        Assert.Equal(2, Active(cut));
        Press(cut, "Home");
        Assert.Equal(0, Active(cut));
    }

    [Fact]
    public void Enter_chooses_the_highlighted_option_fills_the_input_and_closes()
    {
        var cut = Render();
        Press(cut, "ArrowDown");
        Press(cut, "ArrowDown");
        Press(cut, "Enter");
        Assert.Equal(["apricot"], _selected);
        Assert.Equal("apricot", cut.Find("input").GetAttribute("value"));
        Assert.Equal("false", Expanded(cut));
        Assert.False(cut.Find("input").HasAttribute("aria-activedescendant"));
    }

    [Fact]
    public void Escape_closes_without_choosing()
    {
        var cut = Render(value: "ap");
        Press(cut, "ArrowDown");
        Press(cut, "Escape");
        Assert.Equal("false", Expanded(cut));
        Assert.Empty(_selected);
        Assert.Equal("ap", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void Clicking_an_option_chooses_it_and_blur_closes_the_list()
    {
        var cut = Render();
        cut.Find("input").Input("a");
        cut.FindAll("[role=option]")[2].Click();
        Assert.Equal(["avocado"], _selected);
        cut.Find("input").Input("av");
        cut.Find("input").Blur();
        Assert.Equal("false", Expanded(cut));
    }

    [Fact]
    public void With_no_suggestions_the_arrows_leave_the_list_closed()
    {
        var cut = Render(suggestions: []);
        Press(cut, "ArrowDown");
        Press(cut, "ArrowUp");
        Assert.Equal("false", Expanded(cut));
        Assert.Equal(-1, Active(cut));
    }

    [Fact]
    public void Enter_with_the_list_open_but_nothing_highlighted_chooses_nothing()
    {
        var cut = Render();
        cut.Find("input").Input("ap");
        Assert.Equal("true", Expanded(cut));
        Press(cut, "Enter");
        Assert.Empty(_selected);
        Assert.Equal("true", Expanded(cut));
    }

    [Fact]
    public void Null_input_closed_enter_and_shrinking_suggestions_are_handled_safely()
    {
        var cut = Render();
        // Enter while closed -> no-op
        Press(cut, "Enter");
        Assert.Empty(_selected);

        // Null input value -> normalized to ""
        cut.Find("input").TriggerEvent("oninput", new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = null });
        Assert.Equal([""], _typed);

        // Highlight index 2, then shrink suggestions to 1 item, then press Enter -> Choose ignores out-of-range index
        Press(cut, "ArrowDown");
        Press(cut, "ArrowDown");
        Press(cut, "ArrowDown");
        Assert.Equal(2, Active(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Suggestions, [Fruit[0]]));
        Press(cut, "Enter");
        Assert.Empty(_selected);
    }
}
