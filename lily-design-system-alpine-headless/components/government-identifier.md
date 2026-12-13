# GovernmentIdentifier

An identifier section with a parent agency logo, agency name, and required government links.

- HTML tag: `<section>`
- CSS class: `government-identifier`

## Markup

The markup to copy, as the package ships it.

```html
<section
  class="government-identifier"
  aria-label=""
>
  <div class="government-identifier-masthead">
    <!-- Optional logo:
         <img class="government-identifier-logo" src="" alt=""> -->
    <p class="government-identifier-agency">
      <!-- When agencyHref is provided, wrap agencyName in <a href="…">…</a>;
           otherwise wrap in <span>…</span>. -->
    </p>
    <!-- Optional description:
         <p class="government-identifier-description"></p> -->
  </div>

  <nav
    class="government-identifier-links"
    aria-label=""
  >
    <!-- Consumer provides the required links list (typically a <ul> of <li><a></a></li>) -->
  </nav>
</section>
```

## Keyboard

None directly (inner links are focusable as usual)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
