# Person

A self-contained person entity. Renders a native `<article>`, which carries an implicit article role.

- Element: `<lily-person>`

## Usage

From the Storybook story, `components/person.stories.ts`.

```html
<lily-person label="Ada Lovelace"
  ><h2>Ada Lovelace</h2>
  <p>Mathematician and writer.</p></lily-person
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.

## References

- `components/person/index.md` (canonical contract)
