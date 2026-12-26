import { mount } from "svelte";
import EditOnType from "./EditOnType.svelte";
import Harness from "./Harness.svelte";
import LiveWaitingList from "./LiveWaitingList.svelte";
import ScrollBench from "./ScrollBench.svelte";

// ?edit-on-type mounts the editOnType grid (tasks.md P80-T3) on its own, so the widget page's tab order is unchanged.
// ?live mounts the live waiting list (tasks.md P100-T4).
// ?scroll=<rows> mounts the scrolling benchmark's grid (tasks.md P75-T8).
const params = new URLSearchParams(location.search);
const page = params.has("scroll")
    ? ScrollBench
    : params.has("edit-on-type")
      ? EditOnType
      : params.has("live")
        ? LiveWaitingList
        : Harness;
mount(page, { target: document.getElementById("app")! });
