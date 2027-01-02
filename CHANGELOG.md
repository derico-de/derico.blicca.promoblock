# Changelog

## 1.0.0a17 (unreleased)


- Nothing changed yet.


## 1.0.0a16 (2027-01-02)


- Repair `locales/update.py`. It runs from any directory, picks up new texts on
  the first run, and keeps the translations when i18ndude cannot read a file.


## 1.0.0a15 (2026-12-29)


- Show one promo per row in the README and illustrate all three vertical text
  alignments with the image on either side.


## 1.0.0a14 (2026-12-29)


- Show screenshots in the README.


## 1.0.0a13 (2026-12-27)


- Promo images reserve their space before loading on the page and in the
  editor when dimensions are available. The `--promo-image-ratio` fallback
  changes from `auto` to `revert-layer`; explicit crops still work.
- Browsers can use the rendered promo width to select an image scale, even
  when the promo stacks in a narrow column or the theme changes its layout.


## 1.0.0a12 (2026-12-03)

- The block's background style field is now `theme`: the schema property, the
  stored node key and the wrapper attribute `data-style-theme` (was
  `backgroundColor` and `data-style-background-color`). The sidebar label
  reads "Theme". Requires `plone.blicca.auroraeditor` with upgrade step 1014,
  which moves the stored values of every page. A theme that selected on
  `data-style-background-color` must select on `data-style-theme`.

- The image placement and the text style are style fields of the editor
  (`imagePlacement` and `copyPosition` in its `block_style_fields` record).
  The editor and the public page write them on the block wrapper as
  `data-style-image-placement` and `data-style-copy-position`, and the
  stylesheet selects on these attributes. The promo root no longer carries
  `has--align--*` or `has--copy--*`. The placement `center` is now `top`.
  Upgrade step 1004 adds the record entries and renames the stored `align`
  and `copy_position` of every promo. A theme that selected on the old
  classes must select on the wrapper attributes.
- Read a block's background from the `data-style-background-color` attribute
  that the editor writes on the block wrapper, not from the class
  `has--backgroundColor--<id>`. Requires a `plone.blicca.auroraeditor` with
  the `block_style_fields` record. The Background choices, with None first,
  now come from the editor and that record, not from this block's schema; the
  `promoblock.background.none` label is gone.
- Tests and e2e fixtures store the page body the way the editor now does:
  in the `main` region with `"@type": "plate"`, not in `__somersault__`,
  and keep the region out of `blocks_layout`. Requires
  `plone.blicca.auroraeditor>=2.0.0a1`, whose upgrade step 1011 moves
  stored pages, and plone.restapi 10.3.0.


## 1.0.0a11 (2026-11-30)


- Develop and test against the `@plone/*` packages the editor ships
  (`@plone/cmsui` 1.0.0-alpha.19).


## 1.0.0a10 (2026-11-26)

- Develop and test against the `@plone/*` packages the editor ships
  (`@plone/cmsui` 1.0.0-alpha.15). The borrowed class test now also reads
  class lists kept in `classes` constants and the sources of `@plone/quanta`.
- The editor coverage runs in the add-on's own browser test: `invoke e2e`
  starts a Plone with the block installed and checks that the editor offers
  and loads it. It no longer needs an outside site.

- The editor half is linted: `pnpm lint` fails on literal JSX text and on a
  literal `aria-label`, `alt`, `placeholder` or `title`. Tests fail when a
  sidebar word does not come from the catalog, and when the German and
  English catalogs do not hold the same words.
  Pre-commit and CI run lint, typecheck and the tests.
- An empty kicker, title, description or action label shows a greyed
  placeholder in its sidebar field and, while the block is selected, in the
  editor canvas; the link fields show a hint. A block that is not selected
  looks like the public page, unless it has nothing to show. Placeholders
  are never stored and never reach the public page. German ships with the
  package.
- Inserting a promo puts the focus on the Kicker field of the sidebar.
- Translate the sidebar form: fieldsets, field labels, the card link hint,
  the action styles and the Clear and Browse buttons. German ships with the
  package.
- Translate the notices the canvas shows for an action, link, picture or
  placement that will not render; German ships with the package.
- Fix the image field's Clear button: the preview is a small thumbnail again
  and no longer pushes the button out of the sidebar.


## 1.0.0a9 (2026-11-14)


- Image placement and text style move to the Styling fieldset, under the
  block width.
- New "Text style" icon row: with the image left or right, the text sits
  at the top, in the middle or at the bottom beside it, or is sticky and
  stays in view while the image scrolls past. Themes set the sticky top
  offset with `--promo-sticky-top`.
- The image placement offers "Image on top", "Image left", "Image right" and
  the new "Image below", picked from an icon row like the block width.
  Existing promos keep their placement.
- Translate the image placement labels; German ships with the package.
- Require `plone.blicca.auroraeditor` 1.0.0a6 for translated editor strings.


## 1.0.0a8 (2026-11-13)

- Check the published wrapper's required classes without rejecting the
  host's additional background-run markers or depending on class order.


## 1.0.0a7 (2026-11-09)


- A full-width promo's picture runs to the window's edge again, as a
  full-width teaser's does. The copy keeps the host's gutter off the edge.
- Update the rendering tests for configurable block backgrounds: the host
  supplies the colours through CSS classes, not inline custom properties.
- Keep compiled CSS and JavaScript out of Git diffs; the generated files
  remain tracked and ship with the package.


## 1.0.0a6 (2026-10-16)


- Ship the block's stylesheet minified. The blocks view links it outside
  Plone's resource registry, so nothing minified it on the way to the page.
  The build strips comments and whitespace; every value ships as written.


## 1.0.0a5 (2026-10-16)


- The descriptions call the Promo block a Plone block, not an Aurora block.


## 1.0.0a4 (2026-10-12)

- pre-commit leaves build output, scaffold metadata and `.scratch/` alone,
  and the code is ruff-formatted.


## 1.0.0a3 (2026-10-10)

- Drop the retired `block_api` from the block add-on record; needs
  plone.blicca.auroraeditor 1.0.0a4 (upgrade step 1003 deletes a left-over
  record).


## 1.0.0a2 (2026-10-10)

- Declare block-api 2.0 for the Plate 53 editor (upgrade step 1002). A 2.0
  host skips every 1.x declaration. The bundle needs no rebuild: it imports
  none of the `platejs` names 2.0 removed.

- The description uses the editor's own `textarea` widget instead of the
  block's `promo_textarea`, which is gone. Needs a plone.blicca.auroraeditor
  that registers `textarea`; with an older one, or in Aurora proper, the
  description is a single-line input.

- Fix CI picture tests to cover both stock and AVIF-capable `plone.namedfile`
  output. AVIF delivery is optional; the released dependency does not yet
  provide it.


## 1.0.0a1 (2026-10-04)

- The promo image offers AVIF: one `<source type="image/avif">` in front of
  the `<img>`, the ladder's twin in the smaller encoding (served on demand
  by Blicca's `@@images`), with the same `sizes`. The upload-format ladder
  stays on the `<img>`, and the editor's renderer keeps `picture > img`.

- The uninstall and upgrade profiles are out of the Add-ons control panel
  again. `HiddenProfiles` named them all along, but the `INonInstallable`
  utility was never registered in `configure.zcml` — and the panel (and
  `GET /@addons`) only ever sees the class through that registration, so the
  list was inert and `derico.blicca.promoblock.upgrades` was offered as an installable
  add-on of its own. Installing an upgrade profile by hand imports its XML
  without moving the recorded profile version, leaving the site behind what it
  actually has. The test reads the list out of the utility registry now,
  where the control panel reads it, instead of instantiating the class — which
  is why it stayed green through all of this.

- Initial release.
