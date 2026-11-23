/**
 * The words the sidebar form shows: fieldsets, field labels, hints, choices
 * and the two widgets' own buttons, in the editor's language.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import config from '@plone/registry';

import { locales } from '../src/i18n';
import PromoSchema from '../src/promo/schema';
import { PromoImageWidget } from '../src/widgets/ImageWidget';
import { PromoLinkWidget } from '../src/widgets/LinkWidget';
import { editorIn } from './i18n';
import { installUpstreamRegistry } from './upstream-registry';

const upstream = installUpstreamRegistry(config as any);

afterEach(() => {
  cleanup();
  editorIn('en');
});

const schema = (formData: Record<string, unknown> = {}) => PromoSchema({ formData });

const fieldsetTitles = () => schema().fieldsets.map((fieldset) => fieldset.title);

const fieldTitles = () =>
  Object.fromEntries(
    Object.entries(schema().properties as Record<string, any>)
      .filter(([name]) => !['align', 'copy_position'].includes(name))
      .map(([name, field]) => [name, field.title]),
  );

const field = (name: string) => (schema().properties as Record<string, any>)[name];

/** A host with a palette, as Blicca is: `none` and one of the site's own. Left empty after. */
function withBackgrounds<T>(
  run: () => T,
  palette = [
    { name: 'none', label: 'None', style: {} },
    { name: 'grey', label: 'Grau', style: {} },
  ],
): T {
  upstream.registerUtility({
    type: 'styleFieldDefinition',
    name: 'backgroundColor',
    method: () => palette,
  });
  try {
    return run();
  } finally {
    upstream.registerUtility({
      type: 'styleFieldDefinition',
      name: 'backgroundColor',
      method: () => [],
    });
  }
}

describe('the sidebar form', () => {
  it('speaks English by default', () => {
    expect(fieldsetTitles()).toEqual(['Default', 'Actions', 'Styling']);
    expect(fieldTitles()).toEqual({
      head_title: 'Kicker',
      title: 'Title',
      description: 'Description',
      image: 'Image',
      cta_primary_label: 'Primary action label',
      cta_primary_link: 'Primary action link',
      cta_primary_variant: 'Primary action style',
      cta_secondary_label: 'Secondary action label',
      cta_secondary_link: 'Secondary action link',
      cta_secondary_variant: 'Secondary action style',
      card_link: 'Card link',
      blockWidth: 'Block width',
    });
    expect(field('card_link').description).toBe(
      'Makes the whole promo clickable. Ignored while either action has a label.',
    );
    expect(field('cta_primary_variant').choices).toEqual([
      ['button', 'Button'],
      ['link', 'Link'],
    ]);
  });

  it('speaks the editor’s German', () => {
    editorIn('de');
    expect(fieldsetTitles()).toEqual(['Standard', 'Aktionen', 'Gestaltung']);
    expect(fieldTitles()).toEqual({
      head_title: 'Dachzeile',
      title: 'Titel',
      description: 'Beschreibung',
      image: 'Bild',
      cta_primary_label: 'Beschriftung der primären Aktion',
      cta_primary_link: 'Link der primären Aktion',
      cta_primary_variant: 'Stil der primären Aktion',
      cta_secondary_label: 'Beschriftung der sekundären Aktion',
      cta_secondary_link: 'Link der sekundären Aktion',
      cta_secondary_variant: 'Stil der sekundären Aktion',
      card_link: 'Kartenlink',
      blockWidth: 'Blockbreite',
    });
    expect(field('card_link').description).toBe(
      'Macht das ganze Promo anklickbar. Wird ignoriert, solange eine Aktion eine Beschriftung hat.',
    );
    expect(field('cta_secondary_variant').choices).toEqual([
      ['button', 'Schaltfläche'],
      ['link', 'Link'],
    ]);
  });

  it('names the host’s background field and its empty choice, not the site’s colours', () => {
    withBackgrounds(() => {
      expect(field('backgroundColor')).toMatchObject({
        title: 'Background',
        choices: [
          ['none', 'None'],
          ['grey', 'Grau'],
        ],
      });
      editorIn('de');
      expect(field('backgroundColor')).toMatchObject({
        title: 'Hintergrund',
        choices: [
          ['none', 'Keiner'],
          ['grey', 'Grau'],
        ],
      });
    });
  });
});

/**
 * Every word a fieldset or field shows: titles, hints, placeholders, and the
 * labels of choices and icon rows (`[value, label]`, `[Icon, label]`).
 */
function formWords(form: ReturnType<typeof schema>): string[] {
  const properties = Object.values(form.properties as Record<string, any>);
  return [
    ...form.fieldsets.map((fieldset) => fieldset.title),
    ...properties.flatMap((property) => [
      property.title,
      property.description,
      property.placeholder,
      ...(property.choices ?? []).map(([, label]: [string, string]) => label),
      ...Object.values(property.actionsInfoMap ?? {}).map(([, label]: any) => label),
    ]),
  ].filter((word) => word !== undefined);
}

type Catalog = Record<string, unknown>;

const entryIn = (catalog: Catalog, key: string): unknown =>
  key.split('.').reduce<unknown>((node, part) => (node as Catalog | undefined)?.[part], catalog);

/** The dotted keys of a nested catalog: `{ a: { b: 'x' } }` gives `['a.b']`. */
const keysOf = (catalog: Catalog, prefix = ''): string[] =>
  Object.entries(catalog).flatMap(([name, value]) =>
    typeof value === 'string' ? [prefix + name] : keysOf(value as Catalog, `${prefix}${name}.`),
  );

describe('the catalog', () => {
  // i18next's `cimode` answers every lookup with its key, so a word that
  // comes back as anything else never went through `translate()`. The
  // schema's own `title` is the block's name, not a form word.
  it('holds a German and an English entry for every word the form shows', () => {
    editorIn('cimode');
    const words = withBackgrounds(
      () => formWords(schema()),
      [{ name: 'none', label: 'None', style: {} }],
    );
    // A walk that found no words would pass the two checks below.
    expect(words.length).toBeGreaterThan(20);
    expect(words.filter((word) => !word.startsWith('promoblock.'))).toEqual([]);
    for (const catalog of [locales.de, locales.en]) {
      expect(words.filter((key) => typeof entryIn(catalog, key) !== 'string')).toEqual([]);
    }
  });

  // The canvas notices and the widgets' buttons are no schema words; parity
  // keeps every word they use German as soon as it is English.
  it('holds the same words in German and English', () => {
    expect(keysOf(locales.de).sort()).toEqual(keysOf(locales.en).sort());
  });
});

describe('the widgets’ own buttons', () => {
  const props = { name: 'field', label: 'Feld', error: [], required: false };

  it('offer to browse for a link target in German', () => {
    const Picker = () => null;
    upstream.registerWidget({ key: 'widget', definition: { object_browser: Picker } });
    render(<PromoLinkWidget {...props} />);
    expect(screen.getByRole('button', { name: 'Browse…' })).toBeTruthy();
    cleanup();
    editorIn('de');
    render(<PromoLinkWidget {...props} />);
    expect(screen.getByRole('button', { name: 'Durchsuchen…' })).toBeTruthy();
  });

  it('offer to remove the picked image in German', () => {
    const Picker = () => null;
    upstream.registerWidget({ key: 'widget', definition: { image: Picker } });
    render(<PromoImageWidget {...props} defaultValue="../resolveuid/abc" />);
    expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy();
    cleanup();
    editorIn('de');
    render(<PromoImageWidget {...props} defaultValue="../resolveuid/abc" />);
    expect(screen.getByRole('button', { name: 'Entfernen' })).toBeTruthy();
  });

  it('say in German that the editor has no image widget', () => {
    const widgets = (upstream as any).widgets.widget;
    const saved = widgets.image;
    delete widgets.image;
    try {
      editorIn('de');
      render(<PromoImageWidget {...props} />);
      expect(screen.getByText('In diesem Editor ist kein Bild-Widget registriert.')).toBeTruthy();
    } finally {
      widgets.image = saved;
    }
  });
});
