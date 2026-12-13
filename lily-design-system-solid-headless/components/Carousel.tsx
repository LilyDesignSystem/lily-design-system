// Carousel component
//
// A headless carousel container for cycling through slides or content items.
// Renders a <div> with role="region" and aria-roledescription="carousel" so
// assistive technologies announce it properly. Used for image galleries, product
// showcases, testimonial rotators, and featured content. The consumer provides
// all slide content, navigation controls, and autoplay logic.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the carousel region.
//   children — JSX.Element, required. Slide content to render inside the carousel container.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Carousel label="Photo gallery">
//     <div role="group" aria-label="Slide 1">...</div>
//   </Carousel>
//
// Examples:
//
//   <Carousel label="Featured products">
//     {slides.map((slide, i) => (
//       <div role="group" aria-roledescription="slide" aria-label={`Slide ${i + 1} of ${slides.length}`}>
//         {slide.content}
//       </div>
//     ))}
//   </Carousel>
//
// Keyboard:
//   None built-in — the consumer should implement navigation controls
//   (previous/next buttons, arrow keys for slide navigation).
//
// Accessibility:
//   - role="region" identifies the carousel as a landmark
//   - aria-roledescription="carousel" overrides the default "region" announcement
//   - aria-label provides an accessible name describing the carousel content
//
// Internationalization:
//   - Label text comes through the label prop; no hardcoded strings
//   - Slide content and navigation labels are provided by the consumer
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - No internal state for active slide; consumer manages slide state externally
//
// References:
//   - WAI-ARIA Carousel Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
//   - WAI-ARIA Authoring Practices Carousel: https://www.w3.org/WAI/tutorials/carousels/

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface CarouselProps {
    class?: string;
    /** Accessible label. */
    label: string;
    /** Slide elements. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function Carousel(props: CarouselProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <div
            class={`carousel ${p.class}`}
            role="region"
            aria-label={p.label}
            aria-roledescription="carousel"
            {...restProps}
        >
            {p.children}
        </div>
    );
}
