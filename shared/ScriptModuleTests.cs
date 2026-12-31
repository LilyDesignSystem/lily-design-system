// ScriptModule (tasks.md P108-T1): a call with no page to act on does nothing; any other failure reaches the app. Compiled into the
// theme picker's test project, since every helper compiles in the same ScriptModule.cs.

using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.JSInterop;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class ScriptModuleTests
{
    private sealed class Module(Func<object?> call) : IJSObjectReference
    {
        public int Disposed { get; private set; }

        // A call for its effect asks for a type of Blazor's own, which has no value to give.
        private T Returned<T>() => call() is T value ? value : default!;

        public ValueTask<T> InvokeAsync<T>(string identifier, object?[]? args) => new(Returned<T>());

        public ValueTask<T> InvokeAsync<T>(string identifier, CancellationToken cancel, object?[]? args) => new(Returned<T>());

        public ValueTask DisposeAsync()
        {
            Disposed += 1;
            return ValueTask.CompletedTask;
        }
    }

    private sealed class Runtime(Func<IJSObjectReference> import) : IJSRuntime
    {
        public List<string> Imports { get; } = new();

        public ValueTask<T> InvokeAsync<T>(string identifier, object?[]? args)
        {
            Assert.Equal("import", identifier);
            Imports.Add((string)args![0]!);
            return new((T)import());
        }

        public ValueTask<T> InvokeAsync<T>(string identifier, CancellationToken cancel, object?[]? args)
            => InvokeAsync<T>(identifier, args);
    }

    public static TheoryData<Exception> NoPage() => new()
    {
        new InvalidOperationException("JavaScript interop calls cannot be issued at this time."),
        new JSDisconnectedException("gone"),
        new TaskCanceledException(),
        new ObjectDisposedException("circuit"),
    };

    [Fact]
    public async Task Imports_Once_And_Lets_The_Module_Go()
    {
        var module = new Module(() => 7);
        var js = new Runtime(() => module);
        var script = new ScriptModule(js, "./x.js");
        await script.DisposeAsync(); // never used: nothing to let go
        Assert.Equal(7, await script.CallAsync<int>("a"));
        Assert.Equal(7, await script.CallAsync<int>("b"));
        Assert.Equal(new[] { "./x.js" }, js.Imports);
        await script.DisposeAsync();
        await script.DisposeAsync();
        Assert.Equal(1, module.Disposed);
    }

    [Theory]
    [MemberData(nameof(NoPage))]
    public async Task With_No_Page_A_Call_Does_Nothing_And_The_Next_One_Tries_Again(Exception error)
    {
        var ready = false;
        var js = new Runtime(() => ready ? new Module(() => "yes") : throw error);
        var script = new ScriptModule(js, "./x.js");
        Assert.Null(await script.CallAsync<string>("a"));
        Assert.False(await script.CallVoidAsync("a"));
        ready = true;
        Assert.True(await script.CallVoidAsync("a"));
        Assert.Equal("yes", await script.CallAsync<string>("a"));
    }

    [Theory]
    [MemberData(nameof(NoPage))]
    public async Task A_Page_That_Goes_During_A_Call_Is_Ignored(Exception error)
    {
        var script = new ScriptModule(new Runtime(() => new Module(() => throw error)), "./x.js");
        Assert.False(await script.CallAsync<bool>("a"));
        Assert.False(await script.CallVoidAsync("a"));
    }

    [Fact]
    public async Task A_Module_That_Is_Not_Served_And_A_Script_Error_Reach_The_App()
    {
        var missing = new ScriptModule(new Runtime(() => throw new JSException("404")), "./x.js");
        await Assert.ThrowsAsync<JSException>(() => missing.CallVoidAsync("a"));
        var broken = new ScriptModule(new Runtime(() => new Module(() => throw new JSException("TypeError"))), "./x.js");
        await Assert.ThrowsAsync<JSException>(() => broken.CallAsync<string>("a"));
    }
}
