/**
 * The words an empty field shows: greyed in its sidebar input and, for the
 * copy and the action labels, in the canvas of the selected block. Never
 * stored.
 */
import { translate } from '../i18n';

/** The fields whose empty slot the canvas can fill with its placeholder. */
export const CANVAS_PLACEHOLDER_FIELDS = [
  'head_title',
  'title',
  'description',
  'cta_primary_label',
  'cta_secondary_label',
] as const;

export type CanvasPlaceholderField = (typeof CANVAS_PLACEHOLDER_FIELDS)[number];
export type PromoPlaceholders = Partial<Record<CanvasPlaceholderField, string>>;

export const placeholderOf = (field: CanvasPlaceholderField | 'link'): string =>
  translate(`promoblock.placeholder.${field}`);

export function canvasPlaceholders(): PromoPlaceholders {
  return Object.fromEntries(
    CANVAS_PLACEHOLDER_FIELDS.map((field) => [field, placeholderOf(field)]),
  );
}
