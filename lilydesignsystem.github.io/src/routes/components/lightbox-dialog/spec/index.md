# LightboxDialog — spec

Added 2026-12-09 at the maintainer's request, from the catalog gap review: carousel, photo-pack and image show pictures, but nothing opened one at full size.

## Decisions

- **A modal `<dialog>`**, opened with `showModal()` by each catalog's modal helper, as `dialog` and `sheet` are: inert page, Tab kept inside, Escape, focus back to the opener.
- **The close button first**, so it takes focus on open and Escape is never the only way out.
- **Previous and next only report.** The consumer owns the list of pictures, the order, the wrap-round and the label ("photo 3 of 12"), so no count or template is built in.
- **Arrows mirror in right-to-left**, read from the computed direction, as `dial` does (P68-T2).
- **No zoom, pan or swipe** in this first version.

## Verify

- Each catalog's tests: open, close, Escape, both buttons, the arrows in both directions, modifier arrows.
