# derico.blicca.promoblock

A **Promo** block for the Aurora editor in [Plone](https://plone.org) Blicca.
Blicca is the former Plone Classic UI. The block renders a promo card with a
kicker, a title, a description, an optional image and up to two calls to
action, or makes the whole card one link. Everything on the card is written
by the author in the sidebar. Nothing is pulled from another content item.

Typical uses:

- a call to action at the end of a page ("Get in touch", "Book a demo");
- a highlighted announcement with a picture beside the text;
- a card linking to a campaign page, with a kicker above the headline.

The block needs [plone.blicca.auroraeditor](https://github.com/derico-de/plone.blicca.auroraeditor),
which brings the Aurora editor to Blicca. Its editor half is also a plain Plone
block package for Aurora, `@derico/aurora-promo-block`, that an Aurora
frontend can use directly, see
[Using the block in Aurora](#using-the-block-in-aurora).

## Screenshots

The image goes left, right, on top or below:

![Four promos: image left, image right, image on top and image below the text](https://raw.githubusercontent.com/derico-de/derico.blicca.promoblock/main/docs/screenshots/image-placement.png)

With the image on either side, the text can align to the top, middle or bottom:

![Six promos grouped by text alignment: top, middle and bottom, each with the image on the left and then on the right](https://raw.githubusercontent.com/derico-de/derico.blicca.promoblock/main/docs/screenshots/text-position.png)

## Features

- **Authored content.** Kicker, title, description, image, two actions and a
  card link, all written in the sidebar. Nothing is required, so a
  half-finished promo can be saved and published.
- **Image on top, left, right or below.** An icon row in the sidebar picks
  the placement. Left and right make two columns with the image on that
  side; on top and below stack the card and centre the copy. Without an
  image, or below a width of 34rem, the card stacks with the image on top.
- **Text style.** Beside the image, the text sits at the top, in the middle
  or at the bottom, or is sticky and stays in view while a taller image
  scrolls past.
- **Two actions, each a button or a link.** Each action has a label, a link
  and a style. Links can be site content picked from the browser, or a typed
  URL, `mailto:` or `tel:` address.
- **Card link.** If no action has a label, a single link makes the whole
  card clickable.
- **Responsive images.** Only the reference to the image is stored. The
  public page serves the picture variant that fits the block width and the
  placement, with `srcset` and `sizes`, computed on every load. An AVIF
  alternative is included when the host's `plone.namedfile` supports it.
  A rescaled or deleted picture never leaves a broken `<img>` behind.
- **Placeholders.** An empty kicker, title, description or action label
  shows a greyed word in its sidebar field and, while the block is selected,
  in the editor canvas. A block that is not selected looks like the public
  page. The words are never stored or published.
- **Honest editor preview.** The canvas explains anything the author typed
  that will not render, such as an action with a label but no link.
- **One markup, one stylesheet** for the public page, the editor canvas and
  an Aurora frontend.
- **Themeable** through twenty `--promo-*` CSS custom properties.
- **Block width and theme** come from the editor's regular block
  styling controls.

## Requirements

- Plone 6.0 or later
- `plone.blicca.auroraeditor` 1.0.0a6 or later

The JavaScript bundle is committed to the package. No Node is needed at
install time.

## Installation

Add the package to your project's dependencies:

```toml
# pyproject.toml
dependencies = [
    "derico.blicca.promoblock",
]
```

Then install **Derico Blicca Promoblock** from Plone's Add-ons control
panel, or apply the `derico.blicca.promoblock:default` profile. Uninstalling
removes the block registration again.

## Using the block

Insert the **Promo** block in the Aurora editor and fill in the sidebar. The
canvas is a live preview; all editing happens in the sidebar. A new promo
shows greyed placeholders for its empty text fields, and the Kicker field
has the focus, so typing starts there. Fields may stay empty: once you leave
the block, the canvas shows only what you filled in, and the placeholders
return when you select the block again. A promo with nothing to show keeps
them, so it stays visible in the editor.

The sidebar speaks the editor's language. English and German ship with the
package; the tables below use the English labels.

**Default fieldset**

| Field | What it does |
|---|---|
| Kicker | Short line above the title |
| Title | The headline, rendered as an `h2` |
| Description | Plain text below the title |
| Image | Pick or upload a picture. The editor's image widget is used, so it looks the same as in every other block |

**Actions fieldset**

| Field | What it does |
|---|---|
| Primary action label, link, style | The first call to action. Style is Button or Link |
| Secondary action label, link, style | The second one, same shape |
| Card link | Makes the whole card clickable. Shown only while both action labels are empty |

**Styling fieldset**

| Field | What it does |
|---|---|
| Block width | The editor's regular width picker |
| Theme | A block theme, or None, from the editor's `block_style_fields` record. Only shown if the site offers themes |
| Image placement | Image on top, left, right or below, picked from an icon row. Shown only once an image is set |
| Text style | Sticky, top, middle or bottom, picked from an icon row: where the text sits beside the image. Sticky keeps it in view while the image scrolls past. Shown only with the image left or right |

Theme, image placement and text style are style fields of the editor
(`theme`, `imagePlacement` and `copyPosition` in its
`plone.blicca.auroraeditor.block_style_fields` record). The install profile
adds the placement and text style names; a site can remove a name from the
record to stop offering it, and the icon row then shows only the rest. If a
site removes all of a field's names, the sidebar stops offering that field.

Rules worth knowing:

- An action renders only with both a label and a link. A label without a
  link, or a link without a label, renders nothing and the canvas says so.
- As soon as either action has a label, the card link is ignored. Its value
  stays stored and comes back when the labels are cleared. There is never a
  link nested inside another link.
- The link fields accept a picked content item or typed text. Typed links
  must be a path or use `http`, `https`, `mailto` or `tel`. Anything else is
  dropped.
- An image whose target has been deleted stops rendering on the next load.
  The card reflows to the no-image layout and the canvas shows a notice.
- The image is decorative and rendered with an empty `alt`. The title and
  description carry the meaning.

## Rendered markup

Every element appears only when it has content, and no container is emitted
empty, so an empty promo is one `<div>`.

```html
<a class="promo-cardlink" href="…">                <!-- only with an active card link -->
  <div class="promo">
    <picture class="promo-image">                  <!-- only with an image -->
      <source type="image/avif" srcset="…" sizes="…">   <!-- public page, when AVIF is available -->
      <img src="…" srcset="…" sizes="…" width="…" height="…"
           alt="" loading="lazy" decoding="async">
    </picture>
    <div class="promo-copy">
      <p class="promo-kicker">…</p>
      <h2 class="promo-title">…</h2>
      <p class="promo-description">…</p>
      <div class="promo-actions">                  <!-- only with a rendering action -->
        <a class="promo-cta promo-cta-button" href="…">…</a>
        <a class="promo-cta promo-cta-link" href="…">…</a>
      </div>
    </div>
  </div>
</a>
```

- The root `div.promo` carries no modifier class. The host writes the
  stored placement and text style on the block wrapper around this markup,
  for example `data-style-image-placement="left"` and
  `data-style-copy-position="sticky"`, and the stylesheet selects on them.
- The placement applies only while the promo has a `.promo-image`. Without
  an image, or with no or an unknown placement stored, the card stacks with
  the image on top. With `below` the picture still comes first in the
  markup; the stylesheet moves it under the copy.
- The text style applies only with the image left or right. `middle` is the
  default.
- The public page carries the responsive attributes on the `<img>` and,
  when the host supplies AVIF, one AVIF `<source>` in front of it. The React
  renderer emits the same elements and classes with a plain `<img>`.
- The action style is spelled as a class, `promo-cta-button` or
  `promo-cta-link`. There is no class for primary or secondary; DOM order
  tells them apart.
- Block width classes and the style fields' `data-style-*` attributes are
  added by the host on a wrapper around this markup, as for every Plone
  block.
- The sheet sets the host's `--aurora-addon-gutter` to `0px` on that wrapper,
  so at full width the picture runs to the window's edge. The copy keeps
  `--aurora-bleed-gutter` off the edge.

## How it works

The block stores its text fields, the image reference, the link strings, the
placement and the action styles. The image is the only field the server
touches:

1. On every load, a `plone.restapi` block serialization transformer resolves
   the stored image reference and injects `image_url`, `image_scales` and
   `image_field` into the block data, plus `image_ref`, the reference those
   three were derived from. A reference whose target is gone gets `image_ref`
   but no `image_url`, which is how both renderers know to draw the no-image
   layout.
2. On save, a matching deserialization transformer strips all four keys
   again, so derived image data is never written to the database.
3. The public renderer picks the smallest of the site's picture variants
   (`small`, `medium`, `large` or `fullwidth`) that covers the width the
   image can get, derived from the block width and the placement, and puts
   its `srcset` on the `<img>`. With known dimensions, `sizes="auto, …"` lets
   the browser use the actual image width, with the block width and placement
   as a fallback. When `plone.namedfile` supplies AVIF, a `<source>` before
   the `<img>` offers the same scales in that format. An SVG or an external
   image URL gets a plain `<img>`.
4. The React renderer reads `image_url` and reserves space using the matching
   image dimensions from `image_scales`. A freshly picked image that has not
   been serialized yet is previewed from the reference itself, and
   `image_ref` lets the canvas tell a stale derived set from a fresh one.

The transformers are registered for content with the `IBlocks` behavior and
for the site root, so a promo in a footer stored on the site root works on
every page. Nested blocks inside a text container are transformed too.

Two renderers emit the same markup: a Chameleon template registered as the
`@@aurora-block-promo` view for the public page, and a React `view`
component for the editor canvas and for Aurora frontends. The rules that
decide what renders (defaults, the click rule, the link screen, the
effective placement) are spelled once per language, in `promo_data.py` and
in `bundle-src/src/promo/data.ts`, and the Python test suite reads the
TypeScript file to keep the two in step. Both renderers read the shared
fixture `tests/anatomy-cases.json` in their test suites, so they cannot
drift apart unnoticed.

The two-column layouts collapse to the stacked layout through a container
query on the block's own width, not a media query. The editor canvas and the
published page are different widths at the same viewport, and a viewport
query would get the canvas wrong.

## Theming

Nineteen CSS custom properties are the whole styling interface. Set them on
`:root` or on your theme's own scope root; they inherit into the block. Do
not set them on `.promo` itself and do not override the block's rules
directly: the stylesheet is `@scope`-wrapped, and a scoped declaration wins
over an unscoped one of equal specificity, so a plain rule in the theme
would lose.

The block declares none of these properties. Every default is spelled at its
point of use as `var(--promo-x, <default>)`, so a value set on `:root`
inherits in and wins without specificity games. The defaults are plain
literals rather than `--plone-*` or `--aurora-*` tokens, because those
vocabularies differ between themes and are absent in an Aurora frontend. A
theme that wants its own scale sets the property to its own token, for
example `--promo-title-size: var(--plone-text-2xl)`.

| property | default | what it controls |
|---|---|---|
| `--promo-gap` | `2rem` | gap between the image column and the copy column |
| `--promo-flow` | `0.75rem` | rhythm inside the copy stack, including between the two actions |
| `--promo-padding` | `0` | inner padding of the block root |
| `--promo-measure` | `60ch` | max width of the copy |
| `--promo-border` | `none` | border on the block root |
| `--promo-radius` | `0` | corner radius of the block root |
| `--promo-image-width` | `1fr` | the image's grid track at `left` / `right` |
| `--promo-image-ratio` | `revert-layer` | Keep the image's own aspect ratio |
| `--promo-image-radius` | `0` | corner radius of the image |
| `--promo-sticky-top` | `1rem` | distance from the top of the viewport for the sticky text style, e.g. below a sticky header |
| `--promo-kicker-size` | `0.875rem` | kicker font size |
| `--promo-kicker-color` | `currentColor` | kicker colour |
| `--promo-title-size` | `1.75rem` | title font size |
| `--promo-description-size` | `1rem` | description font size |
| `--promo-link-color` | `currentColor` | the `link` action style, and the card link |
| `--promo-cta-bg` | `CanvasText` | button background |
| `--promo-cta-fg` | `Canvas` | button text colour |
| `--promo-cta-hover-bg` | `color-mix(in oklab, var(--promo-cta-bg, CanvasText) 88%, var(--promo-cta-fg, Canvas))` | button background on hover |
| `--promo-cta-radius` | `0.375rem` | button corner radius |
| `--promo-cta-border` | `none` | button border |

Example, a rounded card with a brand-coloured button:

```css
:root {
  --promo-padding: 2rem;
  --promo-border: 1px solid var(--my-border-color);
  --promo-radius: 1rem;
  --promo-image-radius: 0.5rem;
  --promo-image-ratio: 4 / 3;
  --promo-cta-bg: var(--my-brand-color);
  --promo-cta-fg: white;
}
```

Notes:

- The padding defaults to `0` because the host's background band already
  pads the block. Turn padding on together with a border or a background of
  your own.
- The copy width is always capped, so a centred promo at full block width
  does not run its text across the whole bleed.
- Leave the ratio unset to reserve space from the image's `width` and `height`
  before it loads. Setting a ratio crops the image with `object-fit: cover`.
- The image width is a grid track, so `1fr`, `22rem` and `40%` all work.
- The hover background is derived from whatever fill and text colour the
  theme set, so a theme that sets only the fill still gets a hover state.
- A button border exists so a theme can express a ghost button.
- There is no background or foreground property. The block's ground is the
  host's background band, chosen with the block's own theme control.
- The block sets no focus outline and no font weight, line height or text
  transform. The host's focus style and the theme's heading styles apply
  unchanged. One visible consequence: the title has the theme's `h2` weight
  on the public page and the editor's body weight in the canvas.

On the `dark` theme band, Blicca forces every descendant's text colour
to the band's foreground. That flattens the kicker colour, the link colour
and the button text colour on that band. The button background still
applies, so set `--promo-cta-bg` to a colour that works with the band's text
colour.

Adding a property is a minor release. Removing or renaming a property, or
changing a default, is a breaking change. See
[ADR 0002](docs/adr/0002-seam-defaults-live-at-their-point-of-use.md) for
the reasoning.

## Using the block in Aurora

The editor half lives in `bundle-src/` as the npm package
`@derico/aurora-promo-block` (not yet published). It registers the block and
its three widgets through the usual `install(config)` entry point and resolves
every other field to an upstream Aurora widget.

- **The Python package must still be installed on the backend.** The React
  `view` reads the derived image keys the server injects. Without it the
  image does not render.
- **The image field has no label and shows no current selection.** This is
  the host image widget's own shape in both hosts. The canvas is where the
  chosen picture is visible.
- **Bring your own styling.** The stylesheet is scoped to the Blicca roots
  and does not apply in an Aurora frontend.
- The block has been verified against the registry the Aurora installers
  build, not inside a running Aurora application.

## Development

The JavaScript build output is committed into
`src/derico/blicca/promoblock/static/`. Rebuild and commit it whenever
`bundle-src/src/` changes; CI fails when the committed bundle does not match
the source.

```bash
cd bundle-src
pnpm install
pnpm build        # writes ../src/derico/blicca/promoblock/static/promo-block.{js,css}
pnpm test         # reads the built bundle, so build first
pnpm typecheck
```

```bash
uv run --extra test pytest
```

Browser tests: `src/derico/blicca/promoblock/browser_tests/test_e2e.py` drives the
Aurora editor in Chrome against a Plone site that its own plone.app.testing
layer starts, with this add-on installed. It never talks to a running
instance. It needs `pnpm` and Chrome or Chromium.

```bash
uv run --frozen --extra test invoke e2e
```

The task writes its log to `var/test-logs/` and ends with a summary. Only one
browser suite runs at a time on a machine, so it waits for a running one.

`test/seam-lockstep.test.ts` checks that the property table in this README
matches the stylesheet literally, so keep the two in step. Design decisions
are recorded in `docs/adr/`.

Every change to a GenericSetup profile XML file needs an upgrade step, even
in an alpha release. Scaffold it with `plonecli add upgrade_step`.

## License

GPL-2.0-or-later

## Author

Maik Derstappen, [derico](https://derico.de), <md@derico.de>
