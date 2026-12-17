<script lang="ts">
    // A navigation pane, a Splitter and a pane of cards, laid out by the stylesheets of
    // recipes/splitter/static-and-resizable-split.html and recipes/grid/columns-by-container-width.html
    // (browser-tests/layout-recipes.browser.ts). Neither Grid writes a style attribute; the splitter's width reaches the
    // layout as --split-start, set through the CSSOM.
    import Grid from "../components/Grid/Grid.svelte";
    import Splitter from "../components/Splitter/Splitter.svelte";

    let { heading }: { heading: string } = $props();

    let value = $state(256);
    let frame = $state<HTMLElement>();
    $effect(() => {
        frame?.style.setProperty("--split-start", `${value}px`);
    });
</script>

<div
    class="container"
    bind:this={frame}
>
    <Grid
        inlineStyle={false}
        columns="resizable-split"
        gap="md"
    >
        <nav
            id="fixture-split-nav"
            aria-label="Adrannau"
        >
            <ul>
                <li><a href="#now">Nawr</a></li>
                <li><a href="#next">Nesaf</a></li>
            </ul>
        </nav>
        <Splitter
            label="Newid maint yr adrannau"
            unitSize={1}
            min={208}
            max={640}
            bind:value
            aria-controls="fixture-split-nav"
        />
        <section aria-labelledby="fixture-split-heading">
            <h2 id="fixture-split-heading">Nawr</h2>
            <Grid
                inlineStyle={false}
                columns="by-width"
                gap="md"
            >
                <div class="card"><h3 lang="cy">{heading}</h3></div>
                <div class="card"><h3>Repeat prescriptions</h3></div>
                <div class="card"><h3>Test results</h3></div>
            </Grid>
        </section>
    </Grid>
</div>
