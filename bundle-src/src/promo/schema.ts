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
 * one never moves a field before it. Styling's tail nests: `copy_position`
 * needs `align`, which needs an image. Asserted in the vitest suite, so fact
 * 2's hazard cannot creep back.
 */
import { getStyleFieldDefinitionsFromRegistry } from '@plone/helpers';
import { translate } from '../i18n';
import {
  ALIGNMENTS,
  COPY_POSITIONS,
  DEFAULT_ALIGN,
  DEFAULT_COPY_POSITION,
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
 * Backgrounds are the host's palette, not ours — `backgroundField` returns
 * `null` where the host registers none, so the control is absent in Aurora
 * proper BY MECHANISM rather than by a flag we maintain. Verbatim from
 * `collective.fragmentsblock`. Computed from the registry at schema-build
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
  }) as Array<{ name?: unknown; label?: unknown }>;
  const choices = definitions
    .filter((definition) => typeof definition?.name === 'string')
    .map((definition) => [
      definition.name,
      definition.name === 'none'
        ? translate('promoblock.background.none')
        : definition.label || definition.name,
    ]);
  if (!choices.length) return null;
  return {
    title: translate('promoblock.field.background'),
    choices,
    ...(choices.some(([name]) => name === 'none') ? { default: 'none' } : {}),
    styleField: true,
  };
}

const PLACEMENT_ICONS = {
  center: ImageTopIcon,
  left: ImageLeftIcon,
  right: ImageRightIcon,
  below: ImageBelowIcon,
};

/**
 * The host's `align` picker, the icon row the block width uses too, handed
 * the promo's four placements. Its labels are the icons' `aria-label`s.
 */
function placementField() {
  return {
    title: translate('promoblock.placement.title'),
    widget: 'align',
    actions: [...ALIGNMENTS],
    actionsInfoMap: Object.fromEntries(
      ALIGNMENTS.map((value) => [
        value,
        [PLACEMENT_ICONS[value], translate(`promoblock.placement.${value}`)],
      ]),
    ),
    default: DEFAULT_ALIGN,
  };
}

const COPY_POSITION_ICONS = {
  sticky: CopyStickyIcon,
  top: CopyTopIcon,
  middle: CopyMiddleIcon,
  bottom: CopyBottomIcon,
};

/** The same icon row, for where the copy column sits beside the picture. */
function copyPositionField() {
  return {
    title: translate('promoblock.copy_position.title'),
    widget: 'align',
    actions: [...COPY_POSITIONS],
    actionsInfoMap: Object.fromEntries(
      COPY_POSITIONS.map((value) => [
        value,
        [COPY_POSITION_ICONS[value], translate(`promoblock.copy_position.${value}`)],
      ]),
    ),
    default: DEFAULT_COPY_POSITION,
  };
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
      // `widget` outranks `choices` in Field.tsx's resolution order, and
      // `choices` is registered in Blicca only — so a promo field relying on
      // it would silently degrade to a text input in Aurora. promo_select
      // reads the `choices` prop spread from this property.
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
    hasImage && (SIDE_BY_SIDE as readonly string[]).includes(text(formData.align));
  const hasAnyLabel = LABEL_FIELDS.some((field) => filled(formData[field]));
  const background = backgroundField(formData);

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
          ...(hasImage ? ['align'] : []),
          ...(besideCopy ? ['copy_position'] : []),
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
      // The host's multi-line field. Blicca registers `textarea`; Aurora
      // proper does not, and there the description is a single line.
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
      // `id`, on the other hand, is the ONLY lane that can put a widget in
      // front of that name: getWidgetByFieldId(id ?? name) runs first and
      // unconditionally, so a bare `image` field takes the host's own image
      // widget and never consults `widget`. That widget picks and uploads but
      // offers no way to UNSET what it picked in a block-settings form (in
      // either host), which left `align` — offered only while an image is set
      // — stuck on too. `promo_image` wraps the host's widget, keeping the
      // upload, and adds the clear action; the `widget` key repeats the choice
      // for a host that ever reorders the two lanes.
      image: {
        title: translate('promoblock.field.image'),
        id: 'promo_image',
        widget: 'promo_image',
      },

      // A plain data field, not a style field (mirroring Aurora's image block),
      // so no plugin emits its modifier class — both renderers emit
      // `has--align--<value>` themselves. `center` means image ABOVE the copy.
      align: placementField(),

      // Offered only beside the picture; a value set there survives hidden,
      // as `align` does without an image.
      copy_position: copyPositionField(),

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
