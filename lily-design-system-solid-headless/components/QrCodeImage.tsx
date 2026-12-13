// QrCodeImage component
//
// A headless container for displaying a QR code (two-dimensional barcode) that
// encodes data such as URLs, text, contact information, or other machine-readable
// content. It renders a <div> with role="img" and a required aria-label so screen
// reader users understand what the QR code represents. The consumer provides the
// actual QR code rendering (SVG, canvas, or third-party library output) as
// children. Commonly used for sharing links, mobile payments, event check-ins,
// and authentication workflows.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible description of the QR code content via aria-label.
//   children — JSX.Element, required. QR code rendering (SVG, canvas, or other visual output).
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <QrCodeImage label="Scan to visit example.com">{qrSvg}</QrCodeImage>
//
// Examples:
//
//   <QrCodeImage label="Scan to visit example.com">
//     <svg></svg>
//   </QrCodeImage>
//
//
//   <QrCodeImage label="Scan to download the app">
//     <canvas ref={qrCanvasRef}></canvas>
//   </QrCodeImage>
//
// Keyboard:
//   None — this is a passive display container with no interactive behavior.
//
// Accessibility:
//   - role="img" identifies the container as an image for assistive technologies
//   - aria-label provides an accessible description of the encoded content
//   - Screen reader users hear the label instead of seeing the visual barcode
//
// Internationalization:
//   - The label prop is the only user-facing text; no hardcoded strings
//   - Label should describe the encoded content, not "QR code" generically
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Do not generate QR code data — consumer provides the rendered QR content
//   - The label should describe what scanning the code does, not just "QR code"
//
// References:
//   - WAI-ARIA img Role: https://www.w3.org/TR/wai-aria-1.2/#img

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface QrCodeImageProps {
    class?: string;
    /** Accessible label */
    label?: string;
    /** The component content */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function QrCodeImage(props: QrCodeImageProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <div
            class={`qr-code-image ${p.class}`}
            role="img"
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </div>
    );
}
