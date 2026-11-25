/**
 * The Promo's three sidebar widgets and their registration. The description
 * takes the host's own `textarea`.
 *
 * All three keys are **namespaced**. `registerWidget` writes into one global
 * last-wins map (`_data.widgets[key][widgetKey] = definition[widgetKey]`),
 * so a block claiming a generic key changes every other block's fields in
 * the host.
 *
 * `key: 'widget'` puts them where `Field.tsx`'s `getWidgetByName` looks —
 * the lane a schema selects with `widget: 'promo_select'`. Widgets of other
 * blocks share that category, and `promo_` keeps ours from colliding.
 */
import { PromoSelectWidget } from './SelectWidget';
import { PromoLinkWidget } from './LinkWidget';
import { PromoImageWidget } from './ImageWidget';

export { PromoSelectWidget } from './SelectWidget';
export { PromoLinkWidget, storedLinkFor } from './LinkWidget';
export { PromoImageWidget } from './ImageWidget';

/** The only registry surface this module needs. */
type WidgetRegistrar = {
  registerWidget: (options: { key: string; definition: unknown }) => void;
};

/**
 * Schema `widget:` value → component. Also the list ticket 08 asserts.
 *
 * The image property names `promo_image` as its `widget` and, for editors
 * before cmsui 1.0.0-alpha.15, as its `id`: those gave the field name `image`
 * precedence over `widget`. One registration serves both.
 */
export const PROMO_WIDGETS = {
  promo_select: PromoSelectWidget,
  promo_link: PromoLinkWidget,
  promo_image: PromoImageWidget,
} as const;

/**
 * Registered from `install()`, against the config the loader hands us —
 * never the imported singleton — so a host that composes more than one
 * registry gets its widgets on the one it is building.
 */
export function registerPromoWidgets<T extends WidgetRegistrar>(config: T): T {
  config.registerWidget({ key: 'widget', definition: { ...PROMO_WIDGETS } });
  return config;
}
