/**
 * The image placement and text style pickers: the host's `align` icon row,
 * the one the block width uses, handed the promo's names and their translated
 * labels. Both are style fields, so the names offered are the ones the host
 * defines.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import config from '@plone/registry';
import { AlignWidget } from '@plone/cmsui/components/PickerWidgets/PickerWidgets';

import install, { locales } from '../src/index';
import PromoSchema from '../src/promo/schema';
import {
  CopyBottomIcon,
  CopyMiddleIcon,
  CopyStickyIcon,
  CopyTopIcon,
  ImageBelowIcon,
  ImageLeftIcon,
  ImageRightIcon,
  ImageTopIcon,
} from '../src/promo/PlacementIcons';
import { editorIn } from './i18n';
import { installUpstreamRegistry } from './upstream-registry';

install(installUpstreamRegistry(config as any));

const placement = () =>
  (PromoSchema({ formData: { image: '/pic' } }).properties as Record<string, any>).imagePlacement;

const labels = () =>
  Object.fromEntries(
    Object.entries(placement().actionsInfoMap as Record<string, [unknown, string]>).map(
      ([value, [, label]]) => [value, label],
    ),
  );

afterEach(() => {
  cleanup();
  editorIn('en');
});

describe('the image placement field', () => {
  it('offers the four placements, on top first', () => {
    expect(placement().widget).toBe('align');
    expect(placement().actions).toEqual(['top', 'left', 'right', 'below']);
    expect(placement().default).toBe('top');
    expect(placement().styleField).toBe(true);
  });

  it('gives each placement its own icon', () => {
    const icons = Object.fromEntries(
      Object.entries(placement().actionsInfoMap as Record<string, [unknown, string]>).map(
        ([value, [icon]]) => [value, icon],
      ),
    );
    expect(icons).toEqual({
      top: ImageTopIcon,
      left: ImageLeftIcon,
      right: ImageRightIcon,
      below: ImageBelowIcon,
    });
  });

  it('speaks English by default', () => {
    expect(placement().title).toBe('Image placement');
    expect(labels()).toEqual({
      top: 'Image on top',
      left: 'Image left',
      right: 'Image right',
      below: 'Image below',
    });
  });

  it('speaks the editor’s German', () => {
    editorIn('de');
    expect(placement().title).toBe('Bildposition');
    expect(labels()).toEqual({
      top: 'Bild oben',
      left: 'Bild links',
      right: 'Bild rechts',
      below: 'Bild unten',
    });
  });

  it('renders as four labelled icon radios in the host widget', () => {
    const { title, default: _default, ...props } = placement();
    render(<AlignWidget name="field" label={title} value="below" onChange={() => {}} {...props} />);
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(4);
    for (const name of ['Image on top', 'Image left', 'Image right', 'Image below']) {
      expect(screen.getByRole('radio', { name })).toBeTruthy();
    }
    expect((screen.getByRole('radio', { name: 'Image below' }) as HTMLInputElement).checked).toBe(
      true,
    );
  });
});

describe('the text style field', () => {
  const style = () =>
    (PromoSchema({ formData: { image: '/pic', imagePlacement: 'left' } }).properties as Record<
      string,
      any
    >).copyPosition;
  const styleInfo = (pick: 0 | 1) =>
    Object.fromEntries(
      Object.entries(style().actionsInfoMap as Record<string, [unknown, string]>).map(
        ([value, info]) => [value, info[pick]],
      ),
    );

  it('offers sticky, top, middle and bottom, middle by default', () => {
    expect(style().widget).toBe('align');
    expect(style().actions).toEqual(['sticky', 'top', 'middle', 'bottom']);
    expect(style().default).toBe('middle');
    expect(style().styleField).toBe(true);
  });

  it('gives each style its own icon', () => {
    expect(styleInfo(0)).toEqual({
      sticky: CopyStickyIcon,
      top: CopyTopIcon,
      middle: CopyMiddleIcon,
      bottom: CopyBottomIcon,
    });
  });

  it('speaks English by default', () => {
    expect(style().title).toBe('Text style');
    expect(styleInfo(1)).toEqual({
      sticky: 'Sticky',
      top: 'Top',
      middle: 'Middle',
      bottom: 'Bottom',
    });
  });

  it('speaks the editor’s German', () => {
    editorIn('de');
    expect(style().title).toBe('Textstil');
    expect(styleInfo(1)).toEqual({
      sticky: 'Fixiert',
      top: 'Oben',
      middle: 'Mitte',
      bottom: 'Unten',
    });
  });

  it('renders as four labelled icon radios in the host widget', () => {
    const { title, default: _default, ...props } = style();
    render(<AlignWidget name="field" label={title} value="sticky" onChange={() => {}} {...props} />);
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect((screen.getByRole('radio', { name: 'Sticky' }) as HTMLInputElement).checked).toBe(true);
  });
});

describe('the names a host defines', () => {
  const utility = (name: string) =>
    (config as any).getUtility({ type: 'styleFieldDefinition', name }).method;
  const promoDefinitions = utility('imagePlacement');
  const promoPositions = utility('copyPosition');
  const define = (name: string, method: () => unknown) =>
    (config as any).registerUtility({ type: 'styleFieldDefinition', name, method });

  afterEach(() => {
    define('imagePlacement', promoDefinitions);
    define('copyPosition', promoPositions);
  });

  it('are the promo’s own where the host defines none, as in Aurora', () => {
    expect(promoDefinitions().map((definition: any) => definition.name)).toEqual([
      'top',
      'left',
      'right',
      'below',
    ]);
    expect(promoPositions().map((definition: any) => definition.name)).toEqual([
      'sticky',
      'top',
      'middle',
      'bottom',
    ]);
  });

  it('limit the placements offered, in the promo’s order', () => {
    define('imagePlacement', () => [
      { name: 'right', label: 'Rechts' },
      { name: 'top', label: 'Oben' },
    ]);
    expect(placement().actions).toEqual(['top', 'right']);
  });

  it('leave out names the promo has no layout for', () => {
    define('imagePlacement', () => [
      { name: 'top', label: 'Oben' },
      { name: 'diagonal', label: 'Schräg' },
    ]);
    expect(placement().actions).toEqual(['top']);
  });

  it('keep a stored placement the host no longer defines', () => {
    define('imagePlacement', () => [{ name: 'top', label: 'Oben' }]);
    const schema = PromoSchema({ formData: { image: '/pic', imagePlacement: 'below' } });
    expect((schema.properties as Record<string, any>).imagePlacement.actions).toEqual([
      'top',
      'below',
    ]);
  });

  it('drop both fields where the host defines no placement', () => {
    define('imagePlacement', () => []);
    const schema = PromoSchema({ formData: { image: '/pic', imagePlacement: 'left' } });
    expect(schema.properties).not.toHaveProperty('imagePlacement');
    expect(schema.properties).not.toHaveProperty('copyPosition');
  });
});

describe('the catalogs the bundle exports', () => {
  const keys = (catalog: object, prefix = ''): string[] =>
    Object.entries(catalog).flatMap(([key, value]) =>
      typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
    );

  it('keep every string under the add-on’s own prefix', () => {
    expect(Object.keys(locales.en)).toEqual(['promoblock']);
    expect(Object.keys(locales.de)).toEqual(['promoblock']);
  });

  it('translate every English string into German', () => {
    expect(keys(locales.de).sort()).toEqual(keys(locales.en).sort());
  });
});
