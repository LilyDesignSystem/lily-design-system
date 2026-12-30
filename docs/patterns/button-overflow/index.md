# A button bar that does not clip

A recipe for a row of actions on a narrow screen or at a large text size: the actions that do not fit on one line move into
a "More" menu, with the same names in the same order, so nothing is clipped or scrolled sideways (WCAG 1.4.10, 1.4.4). It is
a composition of `tool-bar`, `tool-bar-button`, `dropdown-menu` and `menu-item`, not a new component. Working example:
`/button-overflow` in the SvelteKit examples app, tested by `e2e/button-overflow.spec.ts` (tasks.md P92-T2).

First decide whether you need it. A few short actions can simply wrap (`flex-wrap: wrap`), which needs no script and hides
nothing. Use this recipe when there are many actions and one line matters. Keep the main action out of the menu, or first.

## How it works

1. A hidden copy of the bar, at its natural width, is the ruler: the same classes, `aria-hidden="true"`, `inert`,
   `visibility: hidden`, in a box of zero height that hides its overflow.
2. A `ResizeObserver` watches the wrapper and the ruler, so it runs for a narrower window, browser zoom and a larger text
   size alike.
3. It counts the buttons that fit inside the bar, leaving room for "More" when any are left over.
4. The first ones are `tool-bar-button`s; the rest are `menu-item`s in a `dropdown-menu` named "More actions", whose
   visible text "More" is part of that name (WCAG 2.5.3).

```svelte
<ToolBar label="Document actions">
  {#each actions.slice(0, shown) as action (action)}
    <ToolBarButton onclick={() => run(action)}>{action}</ToolBarButton>
  {/each}
  {#if shown < actions.length}
    <DropdownMenu
      label="More actions"
      triggerAttributes={{ class: "tool-bar-button" }}
    >
      {#snippet trigger()}More{/snippet}
      {#each actions.slice(shown) as action (action)}
        <MenuItem onclick={() => run(action)}>{action}</MenuItem>
      {/each}
    </DropdownMenu>
  {/if}
</ToolBar>
```

## What to keep

- **Focus.** If the focused button moves into the menu, put focus on the "More" button, or it falls to the page.
- **One tab stop.** The toolbar's arrow keys reach "More"; the menu's own items are moved through inside the menu, so
  `tool-bar` needs no overflow hook of its own.
- **Without script** every button is shown and wraps.
- **Names.** Every word comes from your app, "More" and "More actions" included.
