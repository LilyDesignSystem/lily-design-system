# DescriptionList

A definition list displaying information in key-value format <dl>.

## Canonical documentation

See [components/description-list/index.md](../../../../../components/description-list/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Group each term and its definitions in the same item. Use `dt` for the term and `dd` for each definition. Use `label` to name the list or `aria-labelledby` to refer to a visible heading.

```svelte
<script lang="ts">
  import DescriptionList from "./DescriptionList.svelte";
  import DescriptionListItem from "../DescriptionListItem/DescriptionListItem.svelte";
</script>

<DescriptionList label="Delivery details"
  ><DescriptionListItem
    ><dt>Arrival</dt>
    <dd>Friday</dd></DescriptionListItem
  ><DescriptionListItem
    ><dt>Collection point</dt>
    <dd>Station entrance</dd></DescriptionListItem
  ></DescriptionList
>
```

## Files

- `DescriptionList.svelte` — Svelte 5 implementation using runes
- `DescriptionList.test.ts` — vitest + @testing-library/svelte tests
- `DescriptionList.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
