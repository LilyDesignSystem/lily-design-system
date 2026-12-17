# Lessons from popular themes

**Summary.** A survey on 2026-12-17 of which colour themes people use most, across code editors (VS Code, Vim and Neovim,
Emacs) and UI libraries (daisyUI, Bootstrap and Bootswatch, shadcn/ui, Skeleton, Radix, and the headless Bits UI, Melt UI
and TanStack). It chose the twelve themes in the home page's theme row, and suggests themes Lily lacks (Phase 95 in
[tasks.md](../../../tasks.md)). National and government themes were left out on purpose.

## Evidence

**VS Code Marketplace**, installs in the Themes category on 2026-12-17 (public gallery API, sorted by installs; icon packs and
non-theme extensions left out): GitHub Theme 20.9 million, One Dark Pro 13.0 million, Dracula 11.2 million, Atom One Dark 7.5
million, Ayu 4.3 million, Monokai Pro 4.2 million, Winter is Coming 3.8 million, Night Owl 3.6 million, Tokyo Night 3.1
million, Palenight 2.7 million, SynthWave '84 2.6 million, Shades of Purple 2.4 million, Cobalt2 1.9 million, Catppuccin 1.5
million, Atom One Light 1.5 million, Nord 1.3 million, Gruvbox 1.1 million.

**GitHub stars** of the theme projects (Vim, Neovim, Emacs and cross-editor), with each repository's licence: Dracula 23,634
(MIT), Catppuccin 20,035 (MIT), Gruvbox for Vim 15,874 (no licence file detected), Tokyo Night for Neovim 8,359 (Apache-2.0),
Nord 6,927 (MIT), Solarized for Vim 6,585 (no licence file detected), Kanagawa 6,478 (MIT), Everforest 4,305 (MIT), Nightfox
4,108 (MIT), One Dark for Vim 4,004 (MIT), Rosé Pine 3,120 (MIT), Doom Emacs themes 2,434 (MIT), Zenburn for Emacs 1,089
(GPL-3.0), Modus themes 921 (GPL-3.0; built into Emacs).

**daisyUI theme names in public code**, GitHub code search hits for `data-theme="{name}"` on 2026-12-17: forest 25,536,
black 23,072, night 19,744, sunset 8,912, cupcake 8,264, emerald 7,952, dracula 5,792, cyberpunk 5,400, nord 4,904, corporate
3,968, retro 3,704, then dim, pastel, winter, aqua, synthwave, luxury and the rest below 3,000. "forest", "black", "night",
"sunset" and "emerald" are ordinary words, so their counts include pages that are not daisyUI; read them as an upper bound.
`light` and `dark` were not counted: they are the defaults everywhere.

**UI libraries.** Weekly npm downloads on 2026-12-17: bootstrap 8.8 million, @radix-ui/colors 5.4 million, @mantine/core 4.6
million, @radix-ui/themes 2.0 million, daisyui 1.6 million, flowbite 0.9 million, @skeletonlabs/skeleton 168,000, bootswatch
100,000. Their theme sets:

- **Bootstrap** has light and dark colour modes; **Bootswatch** (MIT) adds 26 named themes (Brite, Cerulean, Cosmo, Cyborg,
  Darkly, Flatly, Journal, Litera, Lumen, Lux, Materia, Minty, Morph, Pulse, Quartz, Sandstone, Simplex, Sketchy, Slate, Solar,
  Spacelab, Superhero, United, Vapor, Yeti, Zephyr).
- **shadcn/ui** (and shadcn-svelte, which Bits UI documents) themes by base colour (neutral, stone, zinc, mauve, olive, mist,
  taupe) and accent colour (amber, blue, cyan, emerald, fuchsia, green, indigo, lime, orange, pink, purple, red, rose, sky,
  teal, violet, yellow), each in light and dark.
- **Skeleton** 5.0.7 ships 24 themes, among them Cerberus (its default), Catppuccin, Dracula and Rosé Pine.
- **Radix Themes** has one look with an accent colour and a grey picked from Radix Colors.
- **Bits UI, Melt UI and TanStack** are headless, like Lily, and ship no themes.

## The home page's theme row

Light and dark, then the ten non-governmental Lily themes with the strongest evidence: **Dracula** (the most-starred theme
project; third by VS Code installs), **GitHub Primer** (the GitHub theme is the most-installed VS Code theme), **Nord**,
**Synthwave** (SynthWave '84), **Cupcake**, **Cyberpunk**, **Forest**, **Night**, **Retro** and **Corporate** (the most-used
daisyUI names that are not ordinary words, or that rank high even allowing for that).

## Ideas for Lily

1. **Themes Lily lacks, by evidence** (P95-T14): One Dark (MIT, Atom), Catppuccin (MIT; Latte light and Mocha dark), Tokyo
   Night (MIT for the VS Code theme), Solarized (light and dark; check the licence), Gruvbox (check; Gruvbox Material is MIT),
   Rosé Pine (MIT), Night Owl (MIT) and Ayu (MIT). Each needs its contrast pairs checked: editor palettes are tuned for code,
   and several accent-on-background pairs fail 4.5:1.
2. **A light and dark pair per family** (P95-T15): Catppuccin, Solarized, Gruvbox, One and Ayu come as families. Lily has a
   `data-theme` per stylesheet; a family could set `--lily-theme-family` so a picker can offer "follow the system"
   within one family.
3. **Accent and grey as two choices** (P95-T16): shadcn/ui and Radix let the adopter pick an accent and a grey separately.
   Lily's brand overlays already re-colour a theme; a documented accent-only overlay (primary and its content pair, plus the
   focus ring) would give the same choice without a new theme.
4. **Bootswatch as a migration source** (later): adopters moving from Bootstrap know Bootswatch names; a table mapping the
   nearest Lily theme to each would help them.

## Not adopted

- Monokai Pro: a paid theme. Classic Monokai has no clear licence.
- Copying editor themes' syntax colours: Lily themes colour interfaces, not code.
