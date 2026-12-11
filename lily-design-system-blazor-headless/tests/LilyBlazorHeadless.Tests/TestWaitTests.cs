using Xunit;

namespace LilyBlazorHeadless.Tests;

public class TestWaitTests
{
    [Fact]
    public void Waits_allow_for_a_busy_machine()
    {
        // TestWait's module initializer; without it bUnit waits one second and timer tests fail under load.
        Assert.Equal(TimeSpan.FromSeconds(30), Bunit.TestContext.DefaultWaitTimeout);
    }
}
