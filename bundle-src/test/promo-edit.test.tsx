/**
 * The `edit` half: the canvas is the public rendering plus honesty, and
 * nothing else.
 *
 * Two claims, and they fail for different reasons:
 *
 *  1. **It delegates.** `edit` renders `view` — so the anatomy cannot drift
 *     between the surfaces, and the block has one markup implementation on
 *     this side rather than two.
 *  2. **It is honest.** Every Q8 row that silently discards something the
 *     author typed is announced HERE — which is the reason those rows are
 *     allowed to be silent on the public page. An empty slot is NOT a
 *     mistake and gets no nag, only its greyed placeholder.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import PromoEdit from '../src/promo/PromoEdit';
import PromoView from '../src/promo/PromoView';
import { imageSrc, warnings, type PromoData } from '../src/promo/data';
import { locales } from '../src/i18n';
import { editorIn } from './i18n';

afterEach(() => {
  editorIn('en');
});

const html = (data: PromoData) => render(<PromoEdit data={data} />).container.innerHTML;

/** A picture as the server serves one: reference, provenance stamp, url. */
const SERVED = {
  image: '../resolveuid/8f2c1a9e',
  image_ref: '../resolveuid/8f2c1a9e',
  image_url: '/pic.jpg/@@images/image/large',
} as const;

const REFERENCE_A: PromoData = {
  head_title: 'Kontakt',
  title: 'Erstgespräch vereinbaren',
  description: 'Erzählen Sie uns von Ihrem Vorhaben.',
  cta_primary_label: 'Termin vereinbaren',
  cta_primary_link: '/kontakt',
  cta_primary_variant: 'button',
  cta_secondary_label: 'md@derico.de',
  cta_secondary_link: 'mailto:md@derico.de',
  cta_secondary_variant: 'link',
};

describe('delegation', () => {
  it('renders exactly `view` in edit mode, plus the notes', () => {
    const view = render(<PromoView data={REFERENCE_A} isEditMode />).container.innerHTML;
    // Reference case A is clean, so nothing follows the block — the markup
    // is view's, character for character.
    expect(html(REFERENCE_A).startsWith(view)).toBe(true);
  });

  it('adds nothing at all once every slot is filled', () => {
    const complete: PromoData = { ...REFERENCE_A, ...SERVED };
    expect(warnings(complete)).toEqual([]);
    expect(html(complete)).toBe(
      render(<PromoView data={complete} isEditMode />).container.innerHTML,
    );
  });

  it('seeds nothing — there is no onChangeBlock call to make', () => {
    // derico-hero writes the mockup's copy at insert; ticket 03 Q5 ruled
    // that out for a generic block, so `edit` takes no writer prop and an
    // empty node stays empty however many times it renders.
    const onChangeBlock = () => {
      throw new Error('edit must not write to the document');
    };
    expect(() =>
      render(<PromoEdit {...({ data: {}, block: 'b1', onChangeBlock } as any)} />),
    ).not.toThrow();
    expect(html({})).toContain('<div class="promo">');
  });
});

describe('an empty promo', () => {
  it('gets its placeholders, selected or not, and no nag about blank slots', () => {
    // The placeholders themselves are held by `placeholders.test.tsx`.
    const { container } = render(<PromoEdit data={{}} />);
    const copy = [...container.querySelectorAll('.promo-copy *')];
    expect(copy.filter((element) => !element.matches('.promo-actions'))).toSatisfy(
      (elements: Element[]) =>
        elements.length > 0 && elements.every((element) => element.matches('.promo-placeholder')),
    );
    expect(container.querySelector('.promo-notice')).toBeNull();
  });
});

describe('the notices', () => {
  it.each([
    [
      'a label with no link',
      { cta_primary_label: 'Los' },
      /primary action has a label but no link/,
    ],
    [
      'a link with no label',
      { cta_secondary_link: '/x' },
      /secondary action has a link but no label/,
    ],
    [
      'a link that fails the screen',
      { cta_primary_label: 'Los', cta_primary_link: 'javascript:alert(1)' },
      /is not a kind of link this block follows/,
    ],
    [
      'a card link the labels have orphaned',
      { card_link: '/x', cta_primary_label: 'Los', cta_primary_link: '/y' },
      /card link is ignored while either action has a label/,
    ],
    [
      'a card link that fails the screen',
      { card_link: 'javascript:alert(1)' },
      /card link .* is not a kind of link/,
    ],
    [
      'a placement with no image left to place',
      { imagePlacement: 'left' },
      /no image to place/,
    ],
    [
      'a text style with the image not beside it',
      { image: '/pic', imagePlacement: 'top', copyPosition: 'sticky' },
      /text style is ignored/,
    ],
    [
      'an image value that is not a picture',
      { image: 'mailto:md@derico.de' },
      /is not a kind of picture this block can show/,
    ],
  ] as Array<[string, PromoData, RegExp]>)('announce %s', (_name, data, expected) => {
    expect(warnings(data).join('\n')).toMatch(expected);
    expect(html(data)).toMatch(/class="promo-notice"/);
  });

  it('say nothing about an UNSTAMPED image reference', () => {
    // Indistinguishable from an image picked one second ago on this surface
    // (see imageSrc), so claiming it would mean crying wolf on the common
    // case. The preview is optimistic and self-corrects on the next load.
    expect(warnings({ image: '../resolveuid/gone' })).toEqual([]);
  });

  it('announce a dangling reference once the server has confirmed it', () => {
    // ADR 0003: the stamp is emitted even where nothing resolved, so *stamp
    // present, image_url absent* is the server saying it looked at this exact
    // reference and got nothing. Now a fact, so now sayable.
    const data: PromoData = {
      image: '../resolveuid/gone',
      image_ref: '../resolveuid/gone',
    };
    expect(warnings(data).join('\n')).toMatch(/no longer exists/);
    expect(html(data)).toMatch(/class="promo-notice"/);
  });

  it('quote what the author typed as typed, in an editor that escapes by default', () => {
    void createInstance()
      .use(initReactI18next)
      .init({ lng: 'en', resources: { en: { common: locales.en } }, defaultNS: 'common' });
    expect(warnings({ card_link: 'javascript:alert("x")' })).toEqual([
      'The card link \u201cjavascript:alert("x")\u201d is not a kind of link this block follows.',
    ]);
  });

  it.each([
    [
      { cta_primary_label: 'Los' },
      'Die primäre Aktion hat eine Beschriftung, aber keinen Link, und wird deshalb nicht angezeigt.',
    ],
    [
      { cta_secondary_link: '/x' },
      'Die sekundäre Aktion hat einen Link, aber keine Beschriftung, und wird deshalb nicht angezeigt.',
    ],
    [
      { cta_secondary_label: 'Los', cta_secondary_link: 'javascript:alert(1)' },
      'Der Link „javascript:alert(1)“ der sekundären Aktion ist kein Link, dem dieser Block folgt. Die Aktion wird deshalb nicht angezeigt.',
    ],
    [
      { card_link: '/x', cta_primary_label: 'Los', cta_primary_link: '/y' },
      'Der Kartenlink wird ignoriert, solange eine Aktion eine Beschriftung hat: Die Aktionen nehmen die Klicks entgegen.',
    ],
    [
      { card_link: 'javascript:alert(1)' },
      'Der Kartenlink „javascript:alert(1)“ ist kein Link, dem dieser Block folgt.',
    ],
    [
      { imagePlacement: 'left' },
      'Die Bildposition wird ignoriert: Es gibt kein Bild, das platziert werden könnte.',
    ],
    [
      { image: 'mailto:md@derico.de' },
      '„mailto:md@derico.de“ ist kein Bild, das dieser Block anzeigen kann.',
    ],
    [
      { image: '../resolveuid/gone', image_ref: '../resolveuid/gone' },
      'Das Bild, auf das dieses Promo verweist, existiert nicht mehr. Das Promo wird ohne Bild angezeigt.',
    ],
  ] as Array<[PromoData, string]>)('speak the editor’s German: %o', (data, expected) => {
    editorIn('de');
    expect(warnings(data)).toEqual([expected]);
  });

  it('stay quiet for an untouched promo — a blank slot is not a mistake', () => {
    expect(warnings({})).toEqual([]);
    expect(render(<PromoEdit data={{}} />).container.querySelector('.promo-notice')).toBeNull();
  });

  it('are one element each, outside the root and not editable', () => {
    const data: PromoData = { cta_primary_label: 'Los', imagePlacement: 'left' };
    const { container } = render(<PromoEdit data={data} />);
    const notices = container.querySelectorAll('.promo-notice');
    expect(notices).toHaveLength(warnings(data).length);
    notices.forEach((notice) => {
      expect(notice.getAttribute('contenteditable')).toBe('false');
      expect(notice.closest('.promo')).toBeNull();
    });
  });
});

describe('the picture the canvas shows, ADR 0003', () => {
  it('follows a replacement immediately, without waiting for a reload', () => {
    // The load-time derived set describes the OLD picture and says so, so it
    // is discarded whole and the new reference previews through rung 2.
    const replaced: PromoData = { ...SERVED, image: '../resolveuid/replacement' };
    expect(imageSrc(replaced)).toBe('../resolveuid/replacement/@@images/image/large');
    expect(html(replaced)).toContain('../resolveuid/replacement/@@images/image/large');
    expect(html(replaced)).not.toContain('/pic.jpg/@@images/image/large');
  });

  it('reflows to the no-image layout when the picture is confirmed gone', () => {
    // Both surfaces now agree on this node, which is what let the parity claim
    // drop its stated exception: no <picture>, and the placement snaps to
    // centred because there is nothing left to place.
    const gone: PromoData = { title: 'Plone', imagePlacement: 'left', image: '../resolveuid/gone', image_ref: '../resolveuid/gone' };
    expect(html(gone)).toContain('<div class="promo">');
    expect(html(gone)).not.toContain('promo-image');
  });

  it('achieves both without ever writing to the document', () => {
    // The whole reason ADR 0003 chose provenance over letting `edit` clear the
    // stale keys: freshness bought with a writer would cost the no-writer rule
    // its meaning, and this is the test that rule is pinned by.
    const onChangeBlock = () => {
      throw new Error('edit must not write to the document');
    };
    for (const data of [
      { ...SERVED, image: '../resolveuid/replacement' },
      { image: '../resolveuid/gone', image_ref: '../resolveuid/gone' },
    ]) {
      expect(() =>
        render(<PromoEdit {...({ data, block: 'b1', onChangeBlock } as any)} />),
      ).not.toThrow();
    }
  });
});
