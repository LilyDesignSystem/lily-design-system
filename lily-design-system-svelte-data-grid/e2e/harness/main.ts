import { mount } from "svelte";
import EditOnType from "./EditOnType.svelte";
import Harness from "./Harness.svelte";
import ScrollBench from "./ScrollBench.svelte";

// ?edit-on-type mounts the editOnType grid (tasks.md P80-T3) on its own, so the widget page's tab order is unchanged.
// ?scroll=<rows> mounts the scrolling benchmark's grid (tasks.md P75-T8).
const params = new URLSearchParams(location.search);
const page = params.has("scroll") ? ScrollBench : params.has("edit-on-type") ? EditOnType : Harness;
mount(page, { target: document.getElementById("app")! });
