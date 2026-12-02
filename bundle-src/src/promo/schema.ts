/**
 * The Promo's sidebar form — ticket 03's schema, written verbatim.
 *
 * Three host facts shaped it, and each is load-bearing:
 *
 * 1. The schema function receives `{ props, formData, intl }`, **not**
 *    `{ data }`. `BlockSettingsForm.tsx:60` calls
 *    `schemaProp({ props, formData, intl })`, and upstream's `TeaserSchema`
 *    and `ImageSchema` both destructure `{ formData = {} }`.
 *    `collective.fragmentsblock`'s `FragmentSchema(args?: { data })` reads
 *    `args.data` and therefore always gets `undefined` — harmless there,
 *    because the value only feeds a definition factory. Do not copy it: the
 *    promo's conditionals depend on live form data.
 *
 * 2. `BlockSettingsFormRenderer` keys its fields by ARRAY INDEX
 *    (`key={index}`, line 39) and this function re-runs on every keystroke
 *    (form change → `setNodes` → new `formData` → recompute). A conditional
 *    field that disappears from the MIDDLE of a fieldset shifts every later
 *    field's key, so React reuses one field's component instance and DOM node
 *    for a different field — the input the author is typing in stops being the
 *    field the character went to. Hence the invariant below.
 *
 * 3. `allowExternals` is implemented in NEITHER host's `object_browser` (zero
 *    non-test occurrences in cmsui's `ObjectBrowserWidget`; Blicca substitutes
 *    a `pat-contentbrowser` host that ignores it too). So a picker cannot
 *    express the `mailto:` reference case A needs, and the three link fields
 *    are bare strings behind `promo_link`, which looks the host's own picker
 *    up rather than importing either.
 *
 * INVARIANT: conditional fields only ever form a fieldset's TAIL, so hiding
 * one never moves a field before it. Styling's tail nests: `copyPosition`
 * needs `imagePlacement`, which needs an image. Asserted in the vitest suite, so fact
 * 2's hazard cannot creep back.
 */
import { getStyleFieldDefinitionsFromRegistry } from '@plone/helpers';
import { translate } from '../i18n';
import {
  COPY_POSITION_FIELD,
  COPY_POSITIONS,
  DEFAULT_COPY_POSITION,
  DEFAULT_PLACEMENT,
  IMAGE_PLACEMENT_FIELD,
  PLACEMENTS,
  SIDE_BY_SIDE,
  text,
} from './data';
import { placeholderOf } from './placeholders';
import {
  CopyBottomIcon,
  CopyMiddleIcon,
  CopyStickyIcon,
  CopyTopIcon,
  ImageBelowIcon,
  ImageLeftIcon,
  ImageRightIcon,
  ImageTopIcon,
} from './PlacementIcons';

export const PROMO_BLOCK_TYPE = 'promo';

const BACKGROUND_FIELD_NAME = 'backgroundColor';

/** The two action slots, in sidebar order. "primary" names appearance, not rank. */
const CTA_SLOTS = ['primary', 'secondary'] as const;

const LABEL_FIELDS = CTA_SLOTS.map((slot) => `cta_${slot}_label`);

/** Tolerant truthiness: the value may be null, or a legacy object/array shape. */
function filled(value: unknown): boolean {
  if (typeof value === 'string') return value.trim() !== '';
  return value != null && value !== false;
}

/**
 * Backgrounds are the host's palette, not ours. The registry is asked only
 * to leave the control out where the host registers no definitions, so it is
 * absent in Aurora proper BY MECHANISM rather than by a flag we maintain. The
 * field is declared without choices or a default: the editor fills in "None"
 * first, the definitions and the neutral `none` default from the
 * `block_style_fields` record. Computed from the registry at schema-build
 * time, never from form data, so fact 2 does not touch it.
 *
 * REVISIT (ticket 03, 2026-09-02): if Aurora proper ever registers block
 * background colours upstream, this starts returning a field there too. That
 * is intended, but it hands the block a control it was specified to render
 * without — recheck the neutral-slot default and the image-less reference
 * case then.
 */
function backgroundField(data: Record<string, unknown>) {
  const definitions = getStyleFieldDefinitionsFromRegistry(BACKGROUND_FIELD_NAME, {
    data,
    blockType: PROMO_BLOCK_TYPE,
    fieldName: BACKGROUND_FIELD_NAME,
  }) as unknown[];
  if (!definitions.length) return null;
  return {
    title: translate('promoblock.field.background'),
    styleField: true,
  };
}

const PLACEMENT_ICONS = {
  top: ImageTopIcon,
  left: ImageLeftIcon,
  right: ImageRightIcon,
  below: ImageBelowIcon,
};

const COPY_POSITION_ICONS = {
  sticky: CopyStickyIcon,
  top: CopyTopIcon,
  middle: CopyMiddleIcon,
  bottom: CopyBottomIcon,
};

/**
 * The names of `known` the host defines for a style field, in `known`'s
 * order, plus a stored one the host no longer defines, so the author sees it
 * selected until they pick another. A name the host defines but the promo has
 * no layout for is left out: the sheet would draw it as the default. A host
 * that defines none of the names gets none, a stored one included: it has
 * turned the field off.
 */
function offeredNames<T extends string>(
  field: string,
  known: readonly T[],
  data: Record<string, unknown>,
): T[] {
  const defined = new Set(
    (
      getStyleFieldDefinitionsFromRegistry(field, {
        data,
        blockType: PROMO_BLOCK_TYPE,
        fieldName: field,
      }) as Array<{ name?: unknown }>
    ).map((definition) => definition?.name),
  );
  if (!known.some((name) => defined.has(name))) return [];
  const stored = text(data[field]);
  return known.filter((name) => defined.has(name) || name === stored);
}

/**
 * A style field shown as the host's `align` picker, the icon row the block
 * width uses too. Its labels are the icons' `aria-label`s. `null` where the
 * host defines none of the names, as the background does.
 */
function iconStyleField<T extends string>(
  field: string,
  known: readonly T[],
  icons: Record<T, unknown>,
  catalog: string,
  fallback: T,
  data: Record<string, unknown>,
) {
  const names = offeredNames(field, known, data);
  if (!names.length) return null;
  return {
    title: translate(`${catalog}.title`),
    widget: 'align',
    actions: names,
    actionsInfoMap: Object.fromEntries(
      names.map((name) => [name, [icons[name], translate(`${catalog}.${name}`)]]),
    ),
    default: names.includes(fallback) ? fallback : names[0],
    styleField: true,
  };
}

/** Where the picture sits relative to the copy. `top` means image on top. */
export function placementField(data: Record<string, unknown> = {}) {
  return iconStyleField(
    IMAGE_PLACEMENT_FIELD,
    PLACEMENTS,
    PLACEMENT_ICONS,
    'promoblock.placement',
    DEFAULT_PLACEMENT,
    data,
  );
}

/** Where the copy column sits beside the picture. */
export function copyPositionField(data: Record<string, unknown> = {}) {
  return iconStyleField(
    COPY_POSITION_FIELD,
    COPY_POSITIONS,
    COPY_POSITION_ICONS,
    'promoblock.copy_position',
    DEFAULT_COPY_POSITION,
    data,
  );
}

/** One action slot: a label, a link and a variant. Both variants always shown. */
function ctaProperties(slot: 'primary' | 'secondary') {
  return {
    [`cta_${slot}_label`]: {
      title: translate(`promoblock.field.cta_${slot}_label`),
      placeholder: placeholderOf(`cta_${slot}_label`),
    },
    [`cta_${slot}_link`]: {
      title: translate(`promoblock.field.cta_${slot}_link`),
      placeholder: placeholderOf('link'),
      // Free text, not `object_browser`: neither host implements
      // `allowExternals`, so a picker cannot express the mailto: the first
      // reference case needs. `promo_link` wraps the host's OWN registered
      // object_browser behind a text input, so internal targets stay pickable
      // while the stored value remains a bare string.
      widget: 'promo_link',
    },
    [`cta_${slot}_variant`]: {
      title: translate(`promoblock.field.cta_${slot}_variant`),
      // `widget` outranks `choices` in Field.tsx's resolution order, so the
      // field gets the same select in every host. promo_select reads the
      // `choices` prop spread from this property.
      widget: 'promo_select',
      choices: [
        ['button', translate('promoblock.variant.button')],
        ['link', translate('promoblock.variant.link')],
      ],
      // NOT a storage guarantee — both renderers default to `button`
      // themselves (ticket 03 Q5, implemented in `promo/data.ts`).
      default: 'button',
    },
  };
}

export function PromoSchema({
  formData = {},
}: { formData?: Record<string, unknown> } = {}) {
  const hasImage = filled(formData.image);
  const besideCopy =
    hasImage &&
    (SIDE_BY_SIDE as readonly string[]).includes(text(formData[IMAGE_PLACEMENT_FIELD]));
  const hasAnyLabel = LABEL_FIELDS.some((field) => filled(formData[field]));
  const background = backgroundField(formData);
  const placement = placementField(formData);
  const position = copyPositionField(formData);

  return {
    title: 'Promo',
    fieldsets: [
      {
        id: 'default',
        title: translate('promoblock.fieldset.default'),
        fields: [
          'head_title',
          'title',
          'description',
          'image',
        ],
      },
      {
        id: 'actions',
        title: translate('promoblock.fieldset.actions'),
        fields: [
          'cta_primary_label',
          'cta_primary_link',
          'cta_primary_variant',
          'cta_secondary_label',
          'cta_secondary_link',
          'cta_secondary_variant',
          ...(hasAnyLabel ? [] : ['card_link']),
        ],
      },
      {
        id: 'styling',
        title: translate('promoblock.fieldset.styling'),
        // The background depends on the host, not on form data, so it stays
        // ahead of the form-data conditionals that form the tail.
        fields: [
          'blockWidth',
          ...(background ? [BACKGROUND_FIELD_NAME] : []),
          ...(placement && hasImage ? [IMAGE_PLACEMENT_FIELD] : []),
          ...(placement && position && besideCopy ? [COPY_POSITION_FIELD] : []),
        ],
      },
    ],
    properties: {
      // Aurora's spellings on disk, the author's words in the sidebar — so a
      // teaser<->promo migration stays a rename-free copy.
      // An empty field shows its placeholder; the canvas shows the same word
      // in the slot (`placeholders.ts`).
      head_title: {
        title: translate('promoblock.field.head_title'),
        placeholder: placeholderOf('head_title'),
      },
      title: {
        title: translate('promoblock.field.title'),
        placeholder: placeholderOf('title'),
      },
      // The host's multi-line field.
      description: {
        title: translate('promoblock.field.description'),
        widget: 'textarea',
        placeholder: placeholderOf('description'),
      },

      // Named `image` DELIBERATELY: it is the name on disk, the one the server
      // half reads, and the one a teaser<->promo copy keeps. Do not "fix" it by
      // renaming it or by matching Aurora's image block, which spells it
      // `url` + widget: 'image'.
      //
      // The host's own image widget picks and uploads but offers no way to
      // UNSET what it picked in a block-settings form, which left the placement —
      // offered only while an image is set — stuck on too. `promo_image` wraps
      // it, keeping the upload, and adds the clear action. `id` repeats the
      // choice for editors before cmsui 1.0.0-alpha.15, where the
      // field name outranked `widget`.
      image: {
        title: translate('promoblock.field.image'),
        id: 'promo_image',
        widget: 'promo_image',
      },

      // Style fields: the host puts the stored name on the block wrapper as
      // `data-style-image-placement` / `data-style-copy-position`. The copy
      // position is offered only beside the picture; a value set there
      // survives hidden, as the placement does without an image.
      ...(placement ? { [IMAGE_PLACEMENT_FIELD]: placement } : {}),
      ...(placement && position ? { [COPY_POSITION_FIELD]: position } : {}),

      ...ctaProperties('primary'),
      ...ctaProperties('secondary'),

      // The Promo's own target, offered only while both action labels are empty.
      // A value set earlier survives hidden and returns when the labels clear.
      // Last in its fieldset so appearing and disappearing reindexes nothing.
      card_link: {
        title: translate('promoblock.field.card_link'),
        description: translate('promoblock.field.card_link_hint'),
        widget: 'promo_link',
        placeholder: placeholderOf('link'),
      },

      blockWidth: {
        title: translate('promoblock.field.block_width'),
        widget: 'width',
        default: 'default',
        styleField: true,
      },
      ...(background ? { [BACKGROUND_FIELD_NAME]: background } : {}),
    },
    // Everything is authored, so everything can be left blank.
    required: [],
  };
}

export default PromoSchema;
