/**
 * The placeholders: an empty field shows its word greyed, in its sidebar
 * input and in the canvas. Nothing is stored and the public page shows none.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { PromoBlockInfo, locales } from '../src/index';
import PromoEdit from '../src/promo/PromoEdit';
import PromoView from '../src/promo/PromoView';
import PromoSchema from '../src/promo/schema';
import type { PromoData } from '../src/promo/data';
import { editorIn } from './i18n';

const canvas = (data: PromoData) => render(<PromoEdit data={data} />).container;

/** `[classes, words]` of every placeholder the canvas shows, in order. */
const shown = (data: PromoData) =>
  [...canvas(data).querySelectorAll('.promo-placeholder')].map((element) => [
    element.className,
    element.textContent,
  ]);

afterEach(() => {
  cleanup();
  editorIn('en');
});

describe('the canvas', () => {
  it('fills an empty promo with a word for the copy and both actions', () => {
    expect(shown({})).toEqual([
      ['promo-kicker promo-placeholder', 'Kicker'],
      ['promo-title promo-placeholder', 'Title'],
      ['promo-description promo-placeholder', 'Description'],
      ['promo-cta promo-cta-button promo-placeholder', 'Primary action'],
      ['promo-cta promo-cta-button promo-placeholder', 'Secondary action'],
    ]);
  });

  it('shows no placeholder for the image', () => {
    expect(canvas({}).querySelector('.promo-image, img')).toBeNull();
  });

  it('keeps the tags of the slots it stands in for', () => {
    const tags = [...canvas({}).querySelectorAll('.promo-placeholder')].map(
      (element) => element.tagName,
    );
    expect(tags).toEqual(['P', 'H2', 'P', 'A', 'A']);
  });

  it('gives way to what the author typed, slot by slot', () => {
    const container = canvas({ title: 'Erstgespräch vereinbaren' });
    const title = container.querySelector('.promo-title')!;
    expect([title.className, title.textContent]).toEqual([
      'promo-title',
      'Erstgespräch vereinbaren',
    ]);
    expect(container.querySelectorAll('.promo-placeholder')).toHaveLength(4);
  });

  it('draws an action placeholder in the style its slot has', () => {
    const classes = shown({ cta_secondary_variant: 'link' }).map(([name]) => name);
    expect(classes.slice(3)).toEqual([
      'promo-cta promo-cta-button promo-placeholder',
      'promo-cta promo-cta-link promo-placeholder',
    ]);
  });

  it('keeps the slot order beside an authored action', () => {
    const container = canvas({ cta_secondary_label: 'Mehr', cta_secondary_link: '/mehr' });
    const actions = [...container.querySelectorAll('.promo-cta')].map(
      (element) => element.textContent,
    );
    expect(actions).toEqual(['Primary action', 'Mehr']);
  });

  it('leaves a labelled action without a link to its notice', () => {
    const container = canvas({ cta_primary_label: 'Los' });
    expect([...container.querySelectorAll('.promo-cta')].map((a) => a.textContent)).toEqual([
      'Secondary action',
    ]);
    expect(container.querySelector('.promo-notice')).not.toBeNull();
  });

  it('shows no action placeholder inside a card link', () => {
    const container = canvas({ card_link: '/ziel' });
    expect(container.querySelector('.promo-cardlink')).not.toBeNull();
    expect(container.querySelector('a a, .promo-cta')).toBeNull();
    expect(container.querySelectorAll('.promo-placeholder')).toHaveLength(3);
  });

  it('gives a placeholder no href', () => {
    expect(canvas({}).querySelector('[href]')).toBeNull();
  });

  it('speaks the editor’s German', () => {
    editorIn('de');
    expect(shown({}).map(([, words]) => words)).toEqual([
      'Dachzeile',
      'Titel',
      'Beschreibung',
      'Primäre Aktion',
      'Sekundäre Aktion',
    ]);
  });

  it('writes nothing to the document', () => {
    const onChangeBlock = () => {
      throw new Error('edit must not write to the document');
    };
    expect(() =>
      render(<PromoEdit {...({ data: {}, block: 'b1', onChangeBlock } as any)} />),
    ).not.toThrow();
  });
});

describe('the view', () => {
  it.each([
    ['on the public page', false],
    ['in edit mode without placeholders', true],
  ])('shows an empty promo empty %s', (_name, isEditMode) => {
    expect(render(<PromoView data={{}} isEditMode={isEditMode} />).container.innerHTML).toBe(
      '<div class="promo has--align--center"></div>',
    );
  });
});

describe('the sidebar', () => {
  const placeholders = () =>
    Object.fromEntries(
      Object.entries(PromoSchema({ formData: {} }).properties as Record<string, any>)
        .filter(([, property]) => 'placeholder' in property)
        .map(([name, property]) => [name, property.placeholder]),
    );

  it('greys the same words into the empty inputs, and a hint into the links', () => {
    expect(placeholders()).toEqual({
      head_title: 'Kicker',
      title: 'Title',
      description: 'Description',
      cta_primary_label: 'Primary action',
      cta_primary_link: '/page, https://… or mailto:…',
      cta_secondary_label: 'Secondary action',
      cta_secondary_link: '/page, https://… or mailto:…',
      card_link: '/page, https://… or mailto:…',
    });
  });

  it('speaks the editor’s German', () => {
    editorIn('de');
    expect(placeholders().head_title).toBe('Dachzeile');
    expect(placeholders().card_link).toBe('/seite, https://… oder mailto:…');
  });

  it('translates every placeholder into German', () => {
    expect(Object.keys(locales.de.promoblock.placeholder)).toEqual(
      Object.keys(locales.en.promoblock.placeholder),
    );
  });
});

describe('inserting the block', () => {
  it('asks the editor for the focus on the kicker, the first field shown', () => {
    expect((PromoBlockInfo as Record<string, unknown>).focusFieldOnInsert).toBe('head_title');
    expect(PromoSchema({ formData: {} }).fieldsets[0].fields[0]).toBe('head_title');
  });
});
