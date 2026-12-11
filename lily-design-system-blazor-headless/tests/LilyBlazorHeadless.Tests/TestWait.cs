using System.Runtime.CompilerServices;

namespace LilyBlazorHeadless.Tests;

/// <summary>
/// How long a test waits for something a real timer brings about (a debounced status, a copied flag that clears).
/// bUnit's default is one second, and several tests named two to four; on a busy machine a 200 ms timer was seen to
/// take longer than that, and the tests failed with nothing wrong (tasks.md P74-T3). A wait returns as soon as its
/// assertion holds, so a long limit costs a passing test nothing; only a real failure waits it out.
/// </summary>
internal static class TestWait
{
    [ModuleInitializer]
    internal static void Initialize() => Bunit.TestContext.DefaultWaitTimeout = TimeSpan.FromSeconds(30);
}
