import { mount } from "svelte";
import EditOnType from "./EditOnType.svelte";
import Harness from "./Harness.svelte";

// ?edit-on-type mounts the editOnType grid (tasks.md P80-T3) on its own, so the widget page's tab order is unchanged.
const page = new URLSearchParams(location.search).has("edit-on-type") ? EditOnType : Harness;
mount(page, { target: document.getElementById("app")! });
