# NestNav

A navigation that shows one level of a hierarchy at a time, with a way back. The host builds a `<nav class="nest-nav">` around its children; the levels are `<lily-nest-list>` elements, each nested inside the `<lily-nest-list-item>` whose `<lily-nest-button>` opens it. The behaviour is the shared controller in ../lib/nest-nav.ts.

- Element: `<lily-nest-nav>`

## Usage

From the Storybook story, `components/nest-nav.stories.ts`.

```html
<lily-nest-nav label="Services"
  ><lily-nest-list
    ><lily-nest-list-item><a href="#one">One</a></lily-nest-list-item
    ><lily-nest-list-item value="two"
      ><lily-nest-button>Two</lily-nest-button
      ><lily-nest-list label="Two"
        ><lily-nest-list-item
          ><lily-nest-back-button label="Back to the menu"
            >Back</lily-nest-back-button
          ></lily-nest-list-item
        ><lily-nest-list-item><a href="#two-a">Two A</a></lily-nest-list-item></lily-nest-list
      ></lily-nest-list-item
    ></lily-nest-list
  ></lily-nest-nav
>
```

## Attributes

- `label` — REQUIRED. Accessible name of the navigation.
- `path` — the open rows' values, top level first: a JSON array or a comma-separated list; reflected after a press.

## Events

"lily-change" (bubbling, composed), with detail.path, after a press.
