using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using System.Reflection;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Xunit;

namespace LilyBlazorHeadless.Tests;

// A bound Lily input tells its EditForm that the field changed, as Blazor's own InputBase does (tasks.md P96-T58).
public class EditFormNotificationTests : BunitContext
{
    private sealed class Booking
    {
        [Required(ErrorMessage = "Enter a name")] public string Name { get; set; } = "";
        public bool Agreed { get; set; }
        public double? Age { get; set; }
    }

    private readonly Booking booking = new();
    private readonly EditContext context;
    private readonly List<string> changed = [];

    public EditFormNotificationTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        context = new EditContext(booking);
        context.OnFieldChanged += (_, e) => changed.Add(e.FieldIdentifier.FieldName);
    }

    private IRenderedComponent<TComponent> InForm<TComponent, TValue>(
        Action<ComponentParameterCollectionBuilder<TComponent>> parameters) where TComponent : IComponent =>
        Render<TComponent>(p => { p.AddCascadingValue(context); parameters(p); });

    [Fact]
    public void A_bound_text_input_notifies_after_the_model_has_the_value()
    {
        var seen = "";
        context.OnFieldChanged += (_, _) => seen = booking.Name;
        var cut = InForm<TextInput, string>(p => p
            .Add(x => x.ValueExpression, () => booking.Name)
            .Add(x => x.ValueChanged, value => booking.Name = value));
        cut.Find("input").Input("Ada");
        Assert.Equal(["Name"], changed);
        Assert.Equal("Ada", seen);
        Assert.True(context.IsModified(() => booking.Name));
    }

    [Fact]
    public void A_checkbox_a_switch_and_a_number_notify()
    {
        InForm<CheckboxInput, bool>(p => p.Add(x => x.CheckedExpression, () => booking.Agreed))
            .Find("input").Change(true);
        InForm<SwitchButton, bool>(p => p.Add(x => x.Label, "Agreed").Add(x => x.CheckedExpression, () => booking.Agreed))
            .Find("button").Click();
        InForm<NumberInput, double?>(p => p.Add(x => x.ValueExpression, () => booking.Age))
            .Find("input").Change("42");
        Assert.Equal(["Agreed", "Agreed", "Age"], changed);
    }

    [Fact]
    public void Without_a_binding_or_a_form_nothing_happens()
    {
        InForm<TextInput, string>(p => p.Add(x => x.Label, "Name")).Find("input").Input("Ada");
        var outside = Render<TextInput>(p => p.Add(x => x.ValueExpression, () => booking.Name));
        outside.Find("input").Input("Ada");
        Assert.Empty(changed);
    }

    [Fact]
    public void Validation_messages_follow_what_is_typed_in_an_EditForm()
    {
        var cut = Render<EditForm>(p => p
            .Add(x => x.Model, booking)
            .Add(x => x.ChildContent, _ => builder =>
            {
                builder.OpenComponent<DataAnnotationsValidator>(0);
                builder.CloseComponent();
                builder.OpenComponent<TextInput>(1);
                builder.AddAttribute(2, "Value", booking.Name);
                builder.AddAttribute(3, "ValueChanged", EventCallback.Factory.Create<string>(this, value => booking.Name = value));
                builder.AddAttribute(4, "ValueExpression", (Expression<Func<string>>)(() => booking.Name));
                builder.CloseComponent();
                builder.OpenComponent<ValidationMessage<string>>(5);
                builder.AddAttribute(6, "For", (Expression<Func<string>>)(() => booking.Name));
                builder.CloseComponent();
            }));
        cut.Find("input").Input("Ada");
        Assert.DoesNotContain("Enter a name", cut.Markup);
        cut.Find("input").Input("");
        cut.WaitForAssertion(() => Assert.Contains("Enter a name", cut.Markup));
    }

    [Fact]
    public void Every_bindable_value_has_its_expression_and_hears_of_the_form()
    {
        var missing = new List<string>();
        var checkedCount = 0;
        foreach (var type in typeof(TextInput).Assembly.GetExportedTypes().Where(t => typeof(IComponent).IsAssignableFrom(t) && !t.IsAbstract))
        {
            foreach (var name in new[] { "Value", "Checked", "Selected", "DateValue", "TimeValue" })
            {
                var callback = type.GetProperty($"{name}Changed")?.PropertyType;
                if (callback is not { IsGenericType: true }) continue;
                checkedCount++;
                var value = callback.GetGenericArguments()[0];
                var expression = type.GetProperty($"{name}Expression")?.PropertyType;
                if (expression != typeof(Expression<>).MakeGenericType(typeof(Func<>).MakeGenericType(value)))
                    missing.Add($"{type.Name}.{name}Expression");
                var cascades = false;
                for (var at = type; at is not null && !cascades; at = at.BaseType)
                    cascades = at.GetProperties(BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public | BindingFlags.DeclaredOnly)
                        .Any(p => p.PropertyType == typeof(EditContext) && p.GetCustomAttribute<CascadingParameterAttribute>() is not null);
                if (!cascades) missing.Add($"{type.Name}: no cascading EditContext");
            }
        }
        Assert.Empty(missing);
        Assert.True(checkedCount > 50, $"only {checkedCount} bindable values found");
    }
}
