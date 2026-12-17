<script lang="ts">
    import { siteTheme } from "#lib/site-theme.svelte.js";

    let { label }: { label: string } = $props();

    // Twelve themes: light and dark, then the ten non-governmental themes people use most (spec/lessons/popular-themes,
    // 2026-12-17). Each icon is drawn from the theme's own tokens (themes/tokens/{slug}.json): its page colour, its text
    // colour, and its primary, secondary and accent. A press applies the theme through the header's theme picker, which
    // keeps the choice, so the row and the picker always agree (tasks.md P95-T17).
    const themes = [
        {
            slug: "light",
            name: "Light",
            bg: "#ffffff",
            fg: "#18181b",
            colors: ["#422ad5", "#f43098", "#00d3bb"],
        },
        {
            slug: "dark",
            name: "Dark",
            bg: "#1d232a",
            fg: "#ecf9ff",
            colors: ["#605dff", "#f43098", "#00d3bb"],
        },
        {
            slug: "dracula",
            name: "Dracula",
            bg: "#282a36",
            fg: "#f8f8f3",
            colors: ["#ff79c6", "#bd93f9", "#ffb86c"],
        },
        {
            slug: "github-primer",
            name: "GitHub",
            bg: "#ffffff",
            fg: "#1f2328",
            colors: ["#0969da", "#8250df", "#bf3989"],
        },
        {
            slug: "nord",
            name: "Nord",
            bg: "#eceff4",
            fg: "#2e3440",
            colors: ["#5e81ac", "#81a1c1", "#88c0d0"],
        },
        {
            slug: "synthwave",
            name: "Synthwave",
            bg: "#09002f",
            fg: "#a1b1ff",
            colors: ["#f861b4", "#71d1fe", "#ff8904"],
        },
        {
            slug: "cupcake",
            name: "Cupcake",
            bg: "#faf7f5",
            fg: "#291334",
            colors: ["#44ebd3", "#f9cbe5", "#ffd6a7"],
        },
        {
            slug: "cyberpunk",
            name: "Cyberpunk",
            bg: "#fff248",
            fg: "#000000",
            colors: ["#ff6596", "#00e8ff", "#ce74ff"],
        },
        {
            slug: "forest",
            name: "Forest",
            bg: "#1b1717",
            fg: "#cac9c9",
            colors: ["#1fb854", "#1eb88e", "#1fb8ab"],
        },
        {
            slug: "night",
            name: "Night",
            bg: "#0f172a",
            fg: "#c9cbd0",
            colors: ["#3abdf7", "#818cf8", "#f471b5"],
        },
        {
            slug: "retro",
            name: "Retro",
            bg: "#ece3ca",
            fg: "#793205",
            colors: ["#ff9fa0", "#b7f6cd", "#d08700"],
        },
        {
            slug: "corporate",
            name: "Corporate",
            bg: "#ffffff",
            fg: "#181a2a",
            colors: ["#0082ce", "#61738d", "#009689"],
        },
    ];
</script>

<ul
    class="theme-icon-row"
    aria-label={label}
>
    {#each themes as theme (theme.slug)}
        <li>
            <button
                type="button"
                class="framework-icon-link theme-icon-button"
                aria-pressed={siteTheme.value === theme.slug}
                data-theme-slug={theme.slug}
                onclick={() => (siteTheme.value = theme.slug)}
            >
                <svg
                    viewBox="0 0 40 40"
                    width="40"
                    height="40"
                    aria-hidden="true"
                    focusable="false"
                >
                    <rect
                        x="1"
                        y="1"
                        width="38"
                        height="38"
                        rx="8"
                        fill={theme.bg}
                        stroke={theme.fg}
                        stroke-width="1.5"
                    />
                    {#each theme.colors as color, i (i)}
                        <circle
                            cx={11 + i * 9}
                            cy="16"
                            r="4.5"
                            fill={color}
                        />
                    {/each}
                    <rect
                        x="8"
                        y="26"
                        width="24"
                        height="3"
                        rx="1.5"
                        fill={theme.fg}
                    />
                </svg>
                <span lang="en">{theme.name}</span>
            </button>
        </li>
    {/each}
</ul>

<style>
    /* Laid out like the component and framework rows above it (HomeComponentIcons): the same cells and gaps, centred on the
       intro column and wrapping, never scrolling sideways. A cell grows for a longer name ("Cyberpunk") rather than
       breaking it. */
    .theme-icon-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.25rem;
        width: min(calc(100vw - 2rem), var(--lily-content-max));
        position: relative;
        left: 50%;
        transform: translateX(-50%);
        margin: 1.5rem 0;
        padding: 0;
        list-style: none;
    }
    .theme-icon-row > li {
        margin: 0;
        padding: 0;
        list-style: none;
    }
    .theme-icon-row > li::marker {
        content: none;
    }
    .theme-icon-button {
        width: auto;
        min-width: 3.5rem;
        border: 0;
        background: transparent;
        font: inherit;
        font-size: 0.75rem;
        font-weight: 600;
        cursor: pointer;
    }
    .theme-icon-button svg {
        width: 2.5rem;
        height: 2.5rem;
    }
    /* The current theme: a ring and the primary colour, with aria-pressed saying it to assistive technology, so the state
       is never colour alone. */
    .theme-icon-button[aria-pressed="true"] {
        color: var(--lily-primary);
        box-shadow: inset 0 0 0 2px currentcolor;
    }
    @media (hover: hover) {
        .theme-icon-button:hover {
            background: var(--lily-card-bg);
            color: var(--lily-primary);
        }
    }
    .theme-icon-row:dir(rtl) {
        left: auto;
        right: 50%;
        transform: translateX(50%);
    }
</style>
