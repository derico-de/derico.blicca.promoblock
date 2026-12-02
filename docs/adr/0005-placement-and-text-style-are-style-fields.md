# The image placement and the text style are style fields

ADR 0001 kept `align` a plain data field: both renderers emitted
`has--align--<value>` (and later `has--copy--<value>`) on the promo's root
themselves, and the stylesheet selected on those classes. Since then the
editor gained `block_style_fields` (ADR 0034 in plone.blicca.auroraeditor). A
schema field marked `styleField: true` is offered from the names the site
defines in the `plone.blicca.auroraeditor.block_style_fields` record, and both
surfaces write the stored name on the block wrapper as
`data-style-<kebab-case field>`. The background already works this way.

Both settings now use that mechanism:

- The fields are `imagePlacement` (`top`, `left`, `right`, `below`) and
  `copyPosition` (`sticky`, `top`, `middle`, `bottom`). `align` could not keep
  its name: the editor's wrapper keeps `align` for the image block's own
  markup and never writes a `data-style-align`. `center` becomes `top`,
  because the old name only fit the icon set of Aurora's align widget, and
  the promo draws its own icons.
- The definitions carry no `style`. The rules need descendants and `:has()`,
  which inline custom properties cannot express, so the stylesheet selects on
  the wrapper's attribute.
- The renderers no longer derive an effective placement for the markup. The
  wrapper carries the stored name, and the stylesheet applies a placement
  only to a promo with a `.promo-image` child. The image-less fallback that
  ticket 17 put into both renderers is now one selector.
- The block registers a `styleFieldDefinition` lookup for each field only
  where the host has none. In Blicca the editor's lookup, fed by the record,
  wins; in a plain Aurora host the block's own names are offered.
- Upgrade step 1004 adds the record entries by name, keeping a site's own
  labels, and renames the stored keys of every promo.

## Consequences

- A site can stop offering a placement by removing its name from the record.
- The React and the Chameleon root are both a bare `div.promo`, so the
  parity between them is simpler to hold.
- A stored placement that the site does not define writes no attribute, and
  the promo renders with the image on top.
- The package depends on the editor profile, which owns the record.
