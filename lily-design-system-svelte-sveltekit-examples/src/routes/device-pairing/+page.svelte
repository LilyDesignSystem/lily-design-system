<script lang="ts">
    // Pair a device with a code (tasks.md P82-T7), the recipe recipes/qr-code-image/pairing-code.html made live.
    // Scripted content only: the codes are invented and the QR drawing is a placeholder pattern, not a scannable code.
    // The code is shown as text beside the QR image, whose name carries it too; the expiry is in words; the countdown is a
    // role="timer", which is not live; expiry and revokes are said once in a polite status line. Revoking a device moves
    // focus to the list's heading, since its button goes. e2e/device-pairing.spec.ts checks it by keyboard, with axe.
    import { onDestroy, onMount, tick } from "svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import CollectionList from "#lib/components/CollectionList/CollectionList.svelte";
    import CollectionListItem from "#lib/components/CollectionListItem/CollectionListItem.svelte";
    import QrCodeImage from "#lib/components/QrCodeImage/QrCodeImage.svelte";
    import ScreenReaderSpan from "#lib/components/ScreenReaderSpan/ScreenReaderSpan.svelte";
    import Timer from "#lib/components/Timer/Timer.svelte";

    const LIFETIME = 600;
    const CODES = ["4821 7390", "1693 5048", "7702 3416"];
    let codeIndex = $state(0);
    let left = $state(LIFETIME);
    let said = $state("");
    let devices = $state([
        { name: "Pixel 8", paired: "Paired 2 December 2026" },
        { name: "Kitchen tablet", paired: "Paired 9 November 2026" },
    ]);
    const code = $derived(CODES[codeIndex % CODES.length]);
    const clock = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`);
    const duration = $derived(`PT${Math.floor(left / 60)}M${left % 60}S`);

    let interval: ReturnType<typeof setInterval> | undefined;
    function start() {
        clearInterval(interval);
        left = LIFETIME;
        interval = setInterval(() => {
            left -= 1;
            if (left <= 0) {
                clearInterval(interval);
                said = "This code has expired. Get a new code to pair a device.";
            }
        }, 1000);
    }
    function newCode() {
        codeIndex += 1;
        said = "";
        start();
    }
    async function revoke(name: string) {
        devices = devices.filter((d) => d.name !== name);
        said = `${name} can no longer sign in.`;
        await tick();
        document.getElementById("paired-devices")?.focus();
    }
    onMount(start);
    onDestroy(() => clearInterval(interval));
</script>

<svelte:head>
    <title>Pair a device — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Pair a device</h1>
    <p>
        Invented codes and devices; nothing is paired. The pattern below is a placeholder, not a QR
        code.
    </p>

    <QrCodeImage label={`QR code for the pairing code ${code}`}>
        <svg
            viewBox="0 0 7 7"
            width="112"
            height="112"
            aria-hidden="true"
        >
            <rect
                width="7"
                height="7"
                fill="#ffffff"
            />
            <path
                d="M0 0h3v3H0zM4 0h3v3H4zM0 4h3v3H0zM4 4h1v1H4zM6 4h1v1H6zM5 5h1v1H5zM4 6h1v1H4zM6 6h1v1H6z"
                fill="#000000"
            />
        </svg>
    </QrCodeImage>
    <p>Or type this code on the new device: <strong class="device-pairing-code">{code}</strong></p>
    {#if left > 0}
        <p>
            This code works for 10 minutes. Time left:
            <Timer
                label="Time left"
                datetime={duration}>{clock}</Timer
            >
        </p>
    {:else}
        <Button
            type="button"
            onclick={newCode}>Get a new code</Button
        >
    {/if}
    <p
        role="status"
        class="device-pairing-status"
    >
        {said}
    </p>

    <h2
        id="paired-devices"
        tabindex="-1"
    >
        Paired devices
    </h2>
    <CollectionList aria-labelledby="paired-devices">
        {#each devices as device (device.name)}
            <CollectionListItem
                heading={device.name}
                meta={device.paired}
            >
                <Button
                    type="button"
                    onclick={() => revoke(device.name)}
                    >Revoke<ScreenReaderSpan>{"\u00a0"}{device.name}</ScreenReaderSpan></Button
                >
            </CollectionListItem>
        {/each}
    </CollectionList>
</main>
