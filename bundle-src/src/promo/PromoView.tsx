/**
 * The Promo's markup — and in Aurora proper, its PUBLIC rendering. `view` is
 * not a preview convenience here; it is the block's other renderer, and the
 * Chameleon template in `views/promo_block_view.pt` (ticket 09) must emit the
 * same anatomy element for element, because ONE scope-wrapped stylesheet
 * (ticket 11) dresses both surfaces.
 *
 * The anatomy is ticket 17's table, verbatim and normative. Its shape, and
 * the reasons that survive restating:
 *
 * - **The root is our own `<div class="promo">`**, never the host's
 *   `.block-promo` wrapper stamp. `derico-hero` set the precedent for a
 *   measured reason; the promo's is simpler — the wrapper is the host's and
 *   this block has two hosts, and Aurora's stamp is unverified here (no
 *   `@plone/cmsui` in the checkout, no live Aurora per ticket 02). A block
 *   that owns its root does not care.
 * - **`has--align--<value>` is emitted always**, and carries the EFFECTIVE
 *   placement. `align` is a plain data field, so no plugin stamps it; one
 *   selector family in the sheet instead of two, and no image-presence class
 *   is needed anywhere.
 * - **The card link is a WRAPPER**, outside the root — not a root whose tag
 *   changes to `<a>`. `.promo`'s tag and class list are invariant across every
 *   state, which is the parity this exists to buy. The stretched-link overlay
 *   was rejected: it makes the stylesheet load-bearing for clickability, which
 *   is exactly what ticket 04 hands themes power over.
 * - **Every element is conditional on its own content**, and containers are
 *   never emitted empty. An empty promo is one element and nothing else.
 * - **The image is always `<picture>` + `<img>`**, on both surfaces, so
 *   ticket 09's `image_source()` branch is invisible to the sheet.
 *
 * No `alt` field exists — ticket 03 fixed the schema and did not add one — so
 * the picture is marked decorative. The title and description carry the
 * meaning, and an `alt` invented from `title` would be read twice.
 *
 * NO WHITESPACE-ONLY TEXT NODES. The Plate editable computes
 * `white-space: pre-wrap`, which inherits in and turns every newline between
 * two elements into a real line box. JSX drops inter-element whitespace, so
 * this file is safe by construction; ticket 09's template has to strip its own
 * indentation.
 */
import {
  action,
  cardLink,
  copyPosition,
  CTA_SLOTS,
  DEFAULT_COPY_POSITION,
  effectiveAlign,
  imageSrc,
  labelOf,
  text,
  variantOf,
  type Action,
  type PromoData,
} from './data';
import type { PromoPlaceholders } from './placeholders';

export type PromoViewProps = {
  data?: PromoData;
  /**
   * Set by `edit`. It suppresses `href` on every anchor and nothing else:
   * see `linkProps` below.
   */
  isEditMode?: boolean;
  /** Set by `edit` for the selected block: the word an empty slot shows greyed. */
  placeholders?: PromoPlaceholders;
};

const PLACEHOLDER_CLASS = ' promo-placeholder';

type Slot = { words: string; modifier: string };

/** The author's words, or the placeholder of an empty slot. */
function slotOf(authored: string, placeholder?: string): Slot {
  if (authored || !placeholder) return { words: authored, modifier: '' };
  return { words: placeholder, modifier: PLACEHOLDER_CLASS };
}

type ShownAction = Action & { modifier: string };

/**
 * The actions in slot order. An unlabelled slot stands in with its
 * placeholder, except inside a card link, where an anchor would nest.
 */
function shownActions(
  data: PromoData,
  card: string,
  placeholders?: PromoPlaceholders,
): ShownAction[] {
  return CTA_SLOTS.flatMap((slot) => {
    const authored = action(data, slot);
    if (authored) return [{ ...authored, modifier: '' }];
    const placeholder = placeholders?.[`cta_${slot}_label`];
    if (!placeholder || card || labelOf(data, slot)) return [];
    return [
      {
        label: placeholder,
        href: '',
        variant: variantOf(data, slot),
        modifier: PLACEHOLDER_CLASS,
      },
    ];
  });
}

/**
 * `href` on the public page, nothing in the canvas.
 *
 * DECIDED IN TICKET 08. A live `href` on the card-link wrapper makes the
 * ENTIRE block a navigation target in the editor, so the author cannot click
 * to select the thing they are editing; on an action it throws away unsaved
 * work. Dropping the attribute leaves an `<a>` that is neither focusable nor
 * clickable while keeping the element, its tag and its classes identical — the
 * stylesheet cannot tell the two surfaces apart.
 *
 * CONSEQUENCE FOR TICKET 11: the sheet must never select on `[href]`, or the
 * canvas loses the styling the public page has. `.promo-cardlink` and
 * `.promo-cta` are the hooks.
 */
function linkProps(href: string, isEditMode?: boolean) {
  return isEditMode ? {} : { href };
}

export function PromoView({ data = {}, isEditMode, placeholders }: PromoViewProps) {
  const kicker = slotOf(text(data.head_title), placeholders?.head_title);
  const title = slotOf(text(data.title), placeholders?.title);
  const description = slotOf(text(data.description), placeholders?.description);
  const image = imageSrc(data);
  const card = cardLink(data);
  const cta = shownActions(data, card, placeholders);

  const copy = kicker.words || title.words || description.words || cta.length > 0;

  const position = copyPosition(data);
  const promo = (
    <div
      className={`promo has--align--${effectiveAlign(data)}${
        position === DEFAULT_COPY_POSITION ? '' : ` has--copy--${position}`
      }`}
    >
      {image ? (
        <picture className="promo-image">
          <img src={image} alt="" decoding="async" loading="lazy" />
        </picture>
      ) : null}
      {copy ? (
        <div className="promo-copy">
          {kicker.words ? (
            <p className={`promo-kicker${kicker.modifier}`}>{kicker.words}</p>
          ) : null}
          {title.words ? (
            <h2 className={`promo-title${title.modifier}`}>{title.words}</h2>
          ) : null}
          {description.words ? (
            <p className={`promo-description${description.modifier}`}>{description.words}</p>
          ) : null}
          {cta.length ? (
            <div className="promo-actions">
              {cta.map((shown, slot) => (
                <a
                  key={slot}
                  className={`promo-cta promo-cta-${shown.variant}${shown.modifier}`}
                  {...linkProps(shown.href, isEditMode)}
                >
                  {shown.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  // Never both a wrapper and an action anchor — `cardLink()` owns the click
  // rule, so no interactive element is ever nested in another.
  return card ? (
    <a className="promo-cardlink" {...linkProps(card, isEditMode)}>
      {promo}
    </a>
  ) : (
    promo
  );
}

export default PromoView;
