# NestNav

A navigation that shows one level of a hierarchy at a time, with a way back. The levels are NestList elements, each nested inside the NestListItem whose NestButton opens it. The behaviour is the shared controller in ./nest-nav.ts.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name of the navigation.
- `path` — string[], default []. The open rows' values, top level first; follows the prop.
- `onChange` — (path: string[]) => void, optional. A button changed the path.
- `children` — required. The top-level NestList.
- `...restProps` — spread onto the `<nav>`.
