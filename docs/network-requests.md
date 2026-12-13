# Where the network goes

Lily sends no telemetry. No component, helper, theme or example app reports usage, errors or anything else to the
Lily project or to anyone else, and none loads code, fonts or images from a third-party host.

This page lists every request that Lily's shipped code makes, in the [web catalogs](../spec/index.md) and their helpers.
`bin/check-network-requests` (in `bin/test`) keeps it true: it scans the source that ships in the component, helper and
shared packages, and fails when code gains a `fetch`, an `XMLHttpRequest`, a beacon, a socket, an `import()` of a URL or
a computed path, a created `<link>` or `<script>`, a `new Image()` or a native HTTP client that the table below does not
list. Tests, examples, stories and build output are not shipped, so they are not scanned.

## Requests shipped code makes

| Request                     | Where it goes                                                                                                               | When                                                                                                                                                | How to turn it off                                                                                                                              | Sources                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The chosen theme stylesheet | `{themesUrl}{slug}{extension}`: the `themesUrl` the app gives the theme picker. Lily names no host; serve it from your own. | When a person picks a theme, and once on load for the saved or default theme. The picker adds one `<link rel="stylesheet">` and changes its `href`. | Do not use the theme picker, or link your one theme yourself. Serving the stylesheets from the page's own origin keeps the request first-party. | `link lily-design-system-svelte-theme-picker/ThemePicker.svelte` `link lily-design-system-react-theme-picker/ThemePicker.tsx` `link lily-design-system-vue-theme-picker/ThemePicker.vue` `link lily-design-system-solid-theme-picker/ThemePicker.tsx` `link lily-design-system-angular-theme-picker/theme-picker.component.ts` `link lily-design-system-html-theme-picker/theme-picker.ts` `link lily-design-system-web-components-theme-picker/theme-picker.ts` `link lily-design-system-nunjucks-theme-picker/theme-picker.client.js` `link lily-design-system-blazor-theme-picker/ThemePicker.razor.cs` |

That is the only one. In particular:

- **Locale packs, label packs and time zone names** are imported by the app's own bundler, or read by the app (Blazor's
  `LabelPacks` takes the JSON the app loads). No helper fetches them.
- **Exports** (the data grid, calendar, Gantt chart and Kanban board) build a `blob:` URL in the page and click a
  download link to it. Nothing leaves the device.
- **The theme picker's saved choice** goes to `localStorage` when the app asks for it. The cookie variants in the
  helpers' `examples/` post to the app's own endpoint, which is the app's code, not Lily's.
- **Links and media**: components that render a link, image, video or frame use the URL the app passes. That request is
  the app's, made by the browser when the person follows or loads it.
- **Swift and Kotlin** components make no requests.

## Example apps

The example apps load their own stylesheets, including the chosen theme from `/themes/` on their own origin, and their
own scripts. They use no CDN, web font service or analytics. One locale picker example in the HTML and Web Components helpers imports a message-formatting library from
esm.sh, to show how a consumer could. Examples are not shipped.
