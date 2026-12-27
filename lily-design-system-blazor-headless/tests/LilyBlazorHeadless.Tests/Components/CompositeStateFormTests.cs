// PinInputDiv and Editable given Name (and Form) submit what they show (tasks.md P103-T8).
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CompositeStateFormTests : TestContext
{
    public CompositeStateFormTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void PinInputDiv_sends_the_whole_code_from_a_hidden_field()
    {
        var pin = RenderComponent<PinInputDiv>(p => p.Add(x => x.Value, "12").Add(x => x.Name, "pin").Add(x => x.Form, "owner"));
        var hidden = pin.Find("input[type=hidden]");
        Assert.Equal("pin", hidden.GetAttribute("name"));
        Assert.Equal("owner", hidden.GetAttribute("form"));
        Assert.Equal("12", hidden.GetAttribute("value"));
        pin.FindAll("input[type=text]")[2].Input("3");
        Assert.Equal("123", pin.Find("input[type=hidden]").GetAttribute("value"));
    }

    [Fact]
    public void PinInputDiv_has_no_hidden_field_without_a_name() =>
        Assert.Empty(RenderComponent<PinInputDiv>(p => p.Add(x => x.Value, "12")).FindAll("input[type=hidden]"));

    [Fact]
    public void Editable_names_the_hidden_field_then_the_edit_field()
    {
        var editable = RenderComponent<Editable>(p => p.Add(x => x.Value, "Old").Add(x => x.Name, "title").Add(x => x.Form, "owner"));
        var hidden = editable.Find("input[type=hidden]");
        Assert.Equal(("title", "owner", "Old"), (hidden.GetAttribute("name"), hidden.GetAttribute("form"), hidden.GetAttribute("value")));
        editable.Find("button").Click();
        var field = Assert.Single(editable.FindAll("input"));
        Assert.Equal(("title", "owner"), (field.GetAttribute("name"), field.GetAttribute("form")));
    }

    [Fact]
    public void Editable_adds_no_name_or_field_without_a_name()
    {
        var editable = RenderComponent<Editable>(p => p.Add(x => x.Value, "Old"));
        Assert.Empty(editable.FindAll("input"));
        editable.Find("button").Click();
        Assert.False(editable.Find("input").HasAttribute("name"));
    }
}
