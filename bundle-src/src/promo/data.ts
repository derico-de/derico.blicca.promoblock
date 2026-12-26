/**
 * Reading the Promo's stored JSON — the one place the degradation table
 * lives on this side of the block.
 *
 * Nothing in the schema is `required` (ticket 03 Q5), so every function here
 * has to answer "absent" without throwing: a half-authored promo must
 * preview, save and publish. The table these implement is ticket 03's Q8,
 * and the **server half (ticket 09) implements the same table against the
 * same data** — a change here is a change to both, and the anatomy tests are
 * what catch a one-sided edit.
 *
 * Ticket 03's Q5 fallbacks are applied HERE rather than trusted from the
 * schema's `default` keys: those keys are spread into the widget as props and
 * are not reliably written to the node, so both renderers must carry the
 * fallbacks themselves.
 */
import config from '@plone/registry';
import { translate } from '../i18n';

/** Everything the two renderers read. `unknown`, because nothing is required. */
export type PromoData = {
  head_title?: unknown;
  title?: unknown;
  description?: unknown;
  image?: unknown;
  imagePlacement?: unknown;
  copyPosition?: unknown;
  card_link?: unknown;
  cta_primary_label?: unknown;
  cta_primary_link?: unknown;
  cta_primary_variant?: unknown;
  cta_secondary_label?: unknown;
  cta_secondary_link?: unknown;
  cta_secondary_variant?: unknown;
  /** Injected by ticket 10's serializer; never authored, never persisted. */
  image_url?: unknown;
  image_scales?: unknown;
  image_field?: unknown;
  /**
   * The provenance stamp (ADR 0003): the normalized `image` the other three
   * were derived FROM. Derived like them, stripped on save like them, and
   * never written on this side — `edit` writes nothing at all.
   */
  image_ref?: unknown;
};

/** The two action slots, in sidebar order. "primary" names appearance, not rank. */
export const CTA_SLOTS = ['primary', 'secondary'] as const;
export type CtaSlot = (typeof CTA_SLOTS)[number];

/** Ticket 03 Q5: a variant that was never stored renders as a button. */
export const DEFAULT_VARIANT = 'button';

/**
 * The two style fields of the promo (README, Style fields). Each has an entry
 * in the editor's `block_style_fields` record, so the block wrapper carries
 * the stored name as `data-style-image-placement` / `data-style-copy-position`
 * on both surfaces, and the stylesheet lays the promo out by those attributes.
 */
export const IMAGE_PLACEMENT_FIELD = 'imagePlacement';
export const COPY_POSITION_FIELD = 'copyPosition';

/** No usable placement means "image on top of the copy". */
export const DEFAULT_PLACEMENT = 'top';

/** What the placement picker can produce, in its order. */
export const PLACEMENTS = ['top', 'left', 'right', 'below'] as const;
export type Placement = (typeof PLACEMENTS)[number];

/** The placements that put the copy in a column beside the picture. */
export const SIDE_BY_SIDE = ['left', 'right'] as const;

/**
 * Where the copy column sits beside the picture, in the picker's order.
 * `middle` is the default: the sheet needs no rule for it.
 */
export const COPY_POSITIONS = ['sticky', 'top', 'middle', 'bottom'] as const;
export type CopyPosition = (typeof COPY_POSITIONS)[number];
export const DEFAULT_COPY_POSITION = 'middle';

/** The scale the canvas previews a picked image at. Preview only — the
 *  public page's resolution ladder is the server half's (ticket 09). */
const PREVIEW_SCALE = '@@images/image/large';

const RESOLVEUID = /(?:^|\/)resolveuid\/([^/?#]+)/;

export function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/* ── ticket 03 Q7: one allowlist, spelled twice ─────────────────────────── */

/**
 * The schemes a **link** may carry. An allowlist, not a blocklist: Q1 made
 * all three link fields author-typed free text, and a blocklist fails open on
 * the scheme nobody thought of.
 *
 * `path_of()` is unusable for this — `urlparse("mailto:…").path` is truthy,
 * so it strips the scheme and hands back a bare address.
 *
 * PARITY: the server half (ticket 09) spells the same two tables in Python.
 * They are extended together or not at all; `TestScreenParity` and its
 * vitest counterpart hold them level.
 */
export const LINK_SCHEMES = ['http', 'https', 'mailto', 'tel'] as const;

/** `mailto:` and `tel:` are meaningless as an `<img src>`. */
export const IMAGE_SCHEMES = ['http', 'https'] as const;

/**
 * `value` if it is a usable URL of an allowed scheme, `''` otherwise.
 *
 * A value with no scheme at all is a path — site-relative or document-
 * relative — and passes. `//host/x` is rejected: it is a protocol-relative
 * URL wearing a path's clothes, and the schemes it inherits are not screened.
 */
export function screen(value: unknown, schemes: readonly string[]): string {
  const raw = text(value);
  if (!raw || raw.startsWith('//')) return '';
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(raw);
  if (!scheme) return raw;
  return schemes.includes(scheme[1].toLowerCase()) ? raw : '';
}

export const screenLink = (value: unknown): string => screen(value, LINK_SCHEMES);
export const screenImage = (value: unknown): string => screen(value, IMAGE_SCHEMES);

/* ── the actions ────────────────────────────────────────────────────────── */

export type Action = { label: string; href: string; variant: string };

/** Was a label typed into this slot? The click rule is keyed on this, not on
 *  whether the slot renders — ticket 03 Q8 row 5. */
export function labelOf(data: PromoData, slot: CtaSlot): string {
  return text(data[`cta_${slot}_label` as keyof PromoData]);
}

/**
 * One rendering action, or `null`.
 *
 * Symmetric on purpose (ticket 03 Q8 rows 2 and 3): a label without a link
 * and a link without a label both render nothing, because a button that goes
 * nowhere is worse than an absent one.
 *
 * A link that FAILS the screen is treated exactly as an absent link. Q8's own
 * row 8 said such a link renders "as text, no href"; ticket 17's class table
 * then made `.promo-cta` conditional on "a label **and** a screened link", so
 * the text-only shape would emit an element the anatomy says cannot exist —
 * and would put back the dead button row 2 exists to remove. The canvas names
 * it instead (see `warnings()`).
 */
export function action(data: PromoData, slot: CtaSlot): Action | null {
  const label = labelOf(data, slot);
  const href = screenLink(data[`cta_${slot}_link` as keyof PromoData]);
  if (!label || !href) return null;
  return { label, href, variant: variantOf(data, slot) };
}

export function variantOf(data: PromoData, slot: CtaSlot): string {
  const stored = text(data[`cta_${slot}_variant` as keyof PromoData]);
  return stored === 'link' ? 'link' : DEFAULT_VARIANT;
}

export function actions(data: PromoData): Action[] {
  return CTA_SLOTS.map((slot) => action(data, slot)).filter(
    (entry): entry is Action => entry !== null,
  );
}

/** Any label typed in either slot — the whole of the click rule's condition. */
export function hasAnyLabel(data: PromoData): boolean {
  return CTA_SLOTS.some((slot) => labelOf(data, slot) !== '');
}

/**
 * The card link, or `''`.
 *
 * THE CLICK RULE, spelled once for both surfaces: any action label present ⇒
 * the actions take the clicks and the card link is ignored. Never both, so no
 * interactive element is ever nested inside another. A value hidden by a
 * label survives on disk untouched and returns when the labels clear.
 */
export function cardLink(data: PromoData): string {
  if (hasAnyLabel(data)) return '';
  return screenLink(data.card_link);
}

/* ── the image ──────────────────────────────────────────────────────────── */

/**
 * Every key the serializer injects and the deserializer strips — the whole
 * derived set, named on this side so it can be held level with the Python
 * spelling (`image_transform.DERIVED_FIELDS`).
 *
 * ADR 0003's stated failure mode is a key added on one side only: this list
 * and that tuple are compared by `TestScreenParity`, and the schema suite
 * reads this one to assert that no derived key is ever offered to an author.
 * PARITY: extended together or not at all.
 */
export const DERIVED_KEYS = [
  'image_scales',
  'image_field',
  'image_url',
  'image_ref',
] as const;

/** The stored reference as a string, reading the legacy shapes the host's own
 *  `normalizeImageValue` reads. We never write those shapes back. */
export function storedImage(value: unknown): string {
  const first = Array.isArray(value) ? value[0] : value;
  if (typeof first === 'string') return first.trim();
  if (first && typeof first === 'object') {
    const record = first as Record<string, unknown>;
    return text(record['@id'] ?? record.url);
  }
  return '';
}

/** `config.settings.apiPath`, or `''` — a `@plone/types` Settings field, so
 *  it is the one host-provided value both hosts are known to carry. */
function apiPath(): string {
  const settings = (config as { settings?: { apiPath?: unknown } }).settings;
  return text(settings?.apiPath).replace(/\/+$/, '');
}

/**
 * Is the derived key set about the image the author has now? (ADR 0003.)
 *
 * The comparison is `image_ref` against `storedImage(data.image)` — this
 * side's own normalization, the parity twin of the server's `stored_image()`
 * — rather than a third spelling of the same rule. False for every node the
 * server has not serialized, which is exactly when the derived keys must not
 * be trusted: `edit` never writes one, so an unstamped node is either freshly
 * picked or pre-dates the stamp, and both want the optimistic ladder.
 */
export function derivedAreCurrent(data: PromoData): boolean {
  const stamp = text(data.image_ref);
  return stamp !== '' && stamp === storedImage(data.image);
}

/**
 * The `<img src>` for this promo, on the React surface.
 *
 * DECIDED HERE (this ticket asked for it). Ticket 10's three derived keys
 * arrive with the restapi serialization, so a promo *loaded* from the server
 * carries them — but a freshly picked image is patched client-side as the
 * bare reference alone: `Field.tsx` drops the widget's `extras`, and Blicca's
 * node-patching side channel gates on `@type === 'image'` (ticket 01), so for
 * `promo` it never fires. The canvas therefore needs its own rule over the
 * raw string, with the derived keys as the richer path when present.
 *
 * Upstream's `getPreviewSrc` cannot be that rule: it appends the scale only
 * when the value starts with `/`, and Blicca stores `../resolveuid/<UID>`,
 * which it would emit as a raw, broken `src`.
 *
 * The rule, in order:
 *
 *  0. **The derived set, if it is about the value the author has now** — the
 *     provenance check (ADR 0003). `image_ref` carries the reference the
 *     server derived from, so a matching stamp makes the whole derived set
 *     authoritative: `image_url` is the honest answer for both an in-site
 *     picture and a free-text external one, and its ABSENCE under a matching
 *     stamp is the server saying it looked at this exact reference and got
 *     nothing — a dangling reference, drawn as the no-image layout. A
 *     mismatched or missing stamp says the keys are not about this value, and
 *     the ladder falls through to the rungs below.
 *  2. a **resolveuid** reference ⇒ append the scale and leave the value
 *     relative. Blicca's own `ImageWidget` documents why this resolves: the
 *     `resolveuid` view is registered `for="*"` and `ResolveUIDView` collects
 *     its subpath and 301s to `<target>/@@images/image/large`. Verified in
 *     `plone.outputfilters.browser.resolveuid`.
 *  3. a **site-relative path**, or an absolute URL **under `apiPath`** ⇒ it
 *     names content in this site, so append the scale. This is the branch
 *     that makes a just-picked image preview in Aurora proper, whose widget
 *     stores an absolute `@id`.
 *  4. any other **http(s)** URL ⇒ emit it whole. It is an external picture,
 *     and appending `@@images` to one is a guaranteed 404.
 *
 * No `srcset` is built from `image_scales`, deliberately: `w` descriptors
 * without `sizes` default to `100vw` and over-fetch, and `sizes` depends on
 * `blockWidth` and the theme's layout — neither of which this component can
 * know. The public page's ladder is the server half's job; adding a `srcset`
 * here later is additive and invisible to the stylesheet (ticket 17).
 *
 * WHY THE CHECK, AND WHAT IT BOUGHT. Ticket 08 shipped rung 1 unconditional
 * and accepted one divergence for it: a dangling reference and an image picked
 * one second ago are both `image` set with no usable `image_url`, so the canvas
 * guessed in favour of the common case and previewed a picture the server had
 * already given up on. ADR 0003 named the real defect — a derived key that
 * says what the server computed and not what it computed it FROM — and the
 * stamp closes it in both directions at once: a replaced picture no longer
 * previews as the old one, and a deleted one now draws what the visitor gets.
 * The two renderers therefore agree on every node the server has serialized,
 * with no exception left to state. What remains outside that claim is the node
 * the server has NEVER serialized — a freshly picked image, carrying no stamp
 * — where this ladder previews optimistically, which is the whole reason rungs
 * 2 to 4 exist.
 */
export function imageSrc(data: PromoData): string {
  // Rung 0. A matching stamp makes the derived set final — including the empty
  // answer, which is the dangling reference the server already resolved for us.
  if (derivedAreCurrent(data)) return screenImage(data.image_url);

  const stored = screenImage(storedImage(data.image));
  if (!stored) return '';

  const scaled = `${stored.replace(/\/+$/, '')}/${PREVIEW_SCALE}`;
  if (RESOLVEUID.test(stored) || stored.startsWith('/')) return scaled;

  const root = apiPath();
  if (root && stored.startsWith(`${root}/`)) return scaled;

  return stored;
}

export function imageDimensions(data: PromoData) {
  const { image_scales: scales, image_field: field } = data;
  if (!derivedAreCurrent(data) || typeof field !== 'string') return;
  if (!scales || typeof scales !== 'object') return;
  const entries = (scales as Record<string, unknown>)[field];
  if (!Array.isArray(entries) || !entries[0]) return;
  const { width, height } = entries[0];
  if (Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0) {
    return { width, height };
  }
}

export function hasImage(data: PromoData): boolean {
  return imageSrc(data) !== '';
}

/** Nothing of it is drawn: no image, no copy, no action. */
export function isBlank(data: PromoData): boolean {
  const copy = [data.head_title, data.title, data.description].some((words) => text(words));
  return !hasImage(data) && !copy && actions(data).length === 0;
}

/** The placement the promo is laid out with: `top` without an image. */
export function effectivePlacement(data: PromoData): Placement {
  if (!hasImage(data)) return DEFAULT_PLACEMENT;
  const stored = text(data.imagePlacement) as Placement;
  return PLACEMENTS.includes(stored) ? stored : DEFAULT_PLACEMENT;
}

export function besideCopy(data: PromoData): boolean {
  return (SIDE_BY_SIDE as readonly string[]).includes(effectivePlacement(data));
}

/** The copy column's effective position; `middle` unless beside the picture. */
export function copyPosition(data: PromoData): CopyPosition {
  const stored = text(data.copyPosition) as CopyPosition;
  if (!besideCopy(data) || !COPY_POSITIONS.includes(stored)) return DEFAULT_COPY_POSITION;
  return stored;
}

/* ── editor honesty ─────────────────────────────────────────────────────── */

/**
 * The values the renderers drop, each as a sentence the author can act on.
 *
 * This is what makes Q8's silent resolutions acceptable: every row that
 * discards something an author typed is announced on the canvas and nowhere
 * else. Rows 2 and 3 (a half-filled action), row 5 (a card link the labels
 * have orphaned), row 7 (a placement with no image left to place), row 8 (a
 * link that fails the Q7 screen), and an image value that is not a picture URL
 * at all.
 *
 * A **dangling** image reference is here since ADR 0003, and only since then:
 * the notice is honest exactly when the provenance stamp makes it a fact
 * rather than a guess. Without the stamp this surface cannot tell a deleted
 * target from a picture chosen one second ago, so the same sentence would have
 * fired on the common case — which is why ticket 08 was right to omit it and
 * this one is right to carry it. An unstamped reference still says nothing.
 */
export function warnings(data: PromoData): string[] {
  const notes: string[] = [];
  const picture = storedImage(data.image);
  if (picture && !hasImage(data)) {
    // Two different mistakes, and only the stamp separates them: a value that
    // is not a picture URL at all is the author's typo, while a value that
    // passes the screen and still resolves to nothing is a picture that was
    // deleted out from under this promo. Unstamped, the second is unknowable
    // and falls to the first — but so does nothing, because an unstamped
    // reference that passes the screen has already produced an `<img src>`.
    if (derivedAreCurrent(data) && screenImage(picture)) {
      // Deliberately NOT quoting the value, unlike the sentence below. This
      // case is only ever reached through a PICKED reference — an author-typed
      // URL is emitted whole and never dangles — so the stored value is a
      // `../resolveuid/<uid>` the author has never seen and cannot act on, and
      // the picture it named is deleted, so there is no title left to offer
      // instead. Seen on the running site (ticket 22); the quote below stays,
      // because there the value IS what the author typed.
      notes.push(translate('promoblock.note.image_gone'));
    } else {
      notes.push(translate('promoblock.note.image_unknown', { value: picture }));
    }
  }
  for (const slot of CTA_SLOTS) {
    const label = labelOf(data, slot);
    const stored = text(data[`cta_${slot}_link` as keyof PromoData]);
    if (!label && !stored) continue;
    if (label && !stored) {
      notes.push(translate(`promoblock.note.cta_${slot}_no_link`));
    } else if (!label && stored) {
      notes.push(translate(`promoblock.note.cta_${slot}_no_label`));
    } else if (!screenLink(stored)) {
      notes.push(translate(`promoblock.note.cta_${slot}_bad_link`, { value: stored }));
    }
  }
  const card = text(data.card_link);
  if (card && hasAnyLabel(data)) {
    notes.push(translate('promoblock.note.card_link_ignored'));
  } else if (card && !screenLink(card)) {
    notes.push(translate('promoblock.note.card_link_bad', { value: card }));
  }
  if (text(data.imagePlacement) && !hasImage(data)) {
    notes.push(translate('promoblock.note.placement_ignored'));
  }
  const position = text(data.copyPosition);
  if (position && position !== DEFAULT_COPY_POSITION && copyPosition(data) !== position) {
    notes.push(translate('promoblock.copy_position.ignored'));
  }
  return notes;
}
