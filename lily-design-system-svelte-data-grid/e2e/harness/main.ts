import { mount } from "svelte";
import EditOnType from "./EditOnType.svelte";
import Harness from "./Harness.svelte";
import LeaveEditor from "./LeaveEditor.svelte";
import LiveWaitingList from "./LiveWaitingList.svelte";
import ScrollBench from "./ScrollBench.svelte";
import SlowSave from "./SlowSave.svelte";

// ?edit-on-type mounts the editOnType grid (tasks.md P80-T3) on its own, so the widget page's tab order is unchanged.
// ?leave-editor mounts a sorted grid whose saved edits move its rows (tasks.md P89-T1f).
// ?live mounts the live waiting list (tasks.md P100-T4).
// ?slow-save mounts a grid whose saves take a while and can fail (tasks.md P89-T1).
// ?scroll=<rows> mounts the scrolling benchmark's grid (tasks.md P75-T8).
const params = new URLSearchParams(location.search);
const page = params.has("scroll")
    ? ScrollBench
    : params.has("edit-on-type")
      ? EditOnType
      : params.has("live")
        ? LiveWaitingList
        : params.has("slow-save")
          ? SlowSave
          : params.has("leave-editor")
            ? LeaveEditor
            : Harness;
mount(page, { target: document.getElementById("app")! });
