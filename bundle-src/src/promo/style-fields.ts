/**
 * The promo's two style fields as Aurora `styleFieldDefinition` utilities.
 *
 * Blicca's editor registers the `imagePlacement` and `copyPosition` entries of
 * its `block_style_fields` record under the same names before any block
 * add-on installs, and that registration wins: the site edits the entries in
 * the Aurora Editor control panel. An Aurora app has no such record, so these
 * definitions are what make its style fields plugin write
 * `data-style-image-placement` and `data-style-copy-position` on the block.
 * They carry no custom properties: the layout needs rules for the block's
 * children, which the stylesheet holds.
 */
import { translate } from '../i18n';
import {
  COPY_POSITION_FIELD,
  COPY_POSITIONS,
  IMAGE_PLACEMENT_FIELD,
  PLACEMENTS,
} from './data';

const STYLE_FIELDS = [
  { field: IMAGE_PLACEMENT_FIELD, names: PLACEMENTS, catalog: 'promoblock.placement' },
  { field: COPY_POSITION_FIELD, names: COPY_POSITIONS, catalog: 'promoblock.copy_position' },
];

type Registry = {
  getUtility: (args: { type: string; name: string }) => { method?: unknown } | undefined;
  registerUtility: (args: { type: string; name: string; method: () => unknown }) => void;
};

export function registerPromoStyleFields(config: Registry) {
  for (const { field, names, catalog } of STYLE_FIELDS) {
    const registered = config.getUtility({ type: 'styleFieldDefinition', name: field });
    if (registered?.method) continue;
    config.registerUtility({
      type: 'styleFieldDefinition',
      name: field,
      // Translated on each lookup, so the labels follow the editor's language.
      method: () => names.map((name) => ({ name, label: translate(`${catalog}.${name}`) })),
    });
  }
}
