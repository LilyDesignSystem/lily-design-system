<script lang="ts">
    // A TimeoutDialog whose open state the test sets (tasks.md P87-T14).
    import TimeoutDialog from "../components/TimeoutDialog/TimeoutDialog.svelte";

    let open = $state(false);
    export function setOpen(value: boolean) {
        open = value;
    }
    export function isOpen() {
        return open;
    }
</script>

<TimeoutDialog
    label="Session about to expire"
    bind:open
>
    <div><button type="button">Stay signed in</button></div>
</TimeoutDialog>
