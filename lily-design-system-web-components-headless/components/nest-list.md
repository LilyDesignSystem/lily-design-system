# NestList

One level of a lily-nest-nav: a real `<ol>`. Its `<lily-nest-list-item>` children replace themselves with `<li>`.

- Element: `<lily-nest-list>`

## Usage

From the Storybook story, `components/nest-list.stories.ts`.

```html
<lily-nest-list
  ><lily-nest-list-item><a href="#one">One</a></lily-nest-list-item></lily-nest-list
>
```

## Attributes

- `label` — accessible name, via aria-label.
