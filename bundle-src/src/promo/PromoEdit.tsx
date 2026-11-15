/**
 * The `edit` half: the canvas is a live preview, never an editing surface.
 *
 * Every field is edited in the sidebar (map: sidebar-only editing). The block
 * is a Plate VOID node, so in-canvas text would mean re-solving focus, undo
 * and selection inside a void — and the description is plain text by
 * decision, so there is nothing rich to edit anyway.
 *
 * NOTHING IS SEEDED. `derico-hero` writes the mockup's German copy at insert
 * time; ticket 03 Q5 ruled that out here, because a generic block has no copy
 * that is right for every site and a plausible default belonging to one site
 * is worse than an empty field. So there is no `useEffect`, no
 * `onChangeBlock`, and no ref guard — the whole seeding mechanism the ticket
 * described is moot, and its absence is the decision, not an omission.
 *
 * What the canvas adds instead is HONESTY, and it is the only reason this
 * component exists at all: every Q8 row that discards something the author
 * typed is announced here and nowhere else. That is what makes those silent
 * resolutions acceptable on the public page. An empty slot is NOT announced.
 *
 * THE SELECTED BLOCK SHOWS ITS PLACEHOLDERS (`placeholders.ts`): the empty
 * kicker, title, description and action labels stand in greyed, so the author
 * sees what is left to fill in. A field may stay empty for good, so a block
 * that is not selected draws what the public page will and nothing more.
 * Only a blank promo keeps them: it would draw nothing to click on. The
 * words are the canvas's alone — never stored, never on the public page —
 * and the image gets none.
 *
 * The notices live OUTSIDE the block root and are `contentEditable={false}`,
 * so they can neither be typed into nor reached by the block's own scoped
 * stylesheet selectors, which all descend from `.promo`.
 */
import { isBlank, warnings, type PromoData } from './data';
import { canvasPlaceholders } from './placeholders';
import PromoView from './PromoView';

export type PromoEditProps = {
  data?: PromoData;
  /** The editor's: the caret is in this block. */
  selected?: boolean;
};

export function PromoEdit(props: PromoEditProps) {
  const data = props.data ?? {};
  const notes = warnings(data);
  const placeholders = props.selected || isBlank(data) ? canvasPlaceholders() : undefined;
  return (
    <>
      <PromoView data={data} isEditMode placeholders={placeholders} />
      {notes.map((note) => (
        <p key={note} className="promo-notice" contentEditable={false}>
          {note}
        </p>
      ))}
    </>
  );
}

export default PromoEdit;
