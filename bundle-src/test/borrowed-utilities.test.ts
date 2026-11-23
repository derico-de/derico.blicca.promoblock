/**
 * Every editor utility a component borrows exists in the editor's sheet.
 *
 * The Blicca editor compiles Tailwind from the sources of its pinned `@plone/*`
 * packages, so its sheet holds only the utilities those sources use (contract
 * §6.5). The image preview's `max-h-20` was in none of them: it never applied,
 * and the uncapped preview pushed Clear out of the sidebar. This test checks
 * the borrowed classes against the same packages, as installed here; it is as
 * current as this package's `@plone/*` devDependencies.
 */
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const BUNDLE_SRC = path.resolve(import.meta.dirname, '..');

/**
 * The `@source` packages of the editor's `wrapper/src/styles/index.css` that
 * this package installs. A class only `@platejs` or `@radix-ui` uses is in the
 * sheet but fails here; borrow from a cmsui widget instead.
 */
const HOST_PACKAGES = ['cmsui', 'plate', 'blocks', 'layout', 'theming'];
const SOURCE_FILE = /\.(c|m)?(j|t)sx?$|\.css$/;

/** Stands in for an interpolation, so the tokens touching one can be dropped. */
const INTERPOLATION = '\0';

/** Our own classes, styled by `src/styles.css`. */
const OWN_CLASS = /^promo(-|$)/;

function filesUnder(dir: string, accept: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' ? [] : filesUnder(full, accept);
    }
    return accept.test(entry.name) ? [full] : [];
  });
}

/**
 * The class tokens of a source file: the literals in `className=` expressions
 * and in `…Class` constants. A token touching an interpolation, such as
 * `has--align--${…}`, is incomplete and skipped.
 */
function classTokens(source: string): string[] {
  const expressions = [
    ...source.matchAll(/className=("[^"]*"|\{[^}]*(?:\$\{[^}]*\}[^}]*)*\})/g),
    ...source.matchAll(/const \w*Class\s*=\s*('[^']*'|"[^"]*"|`[^`]*`)/g),
  ].map((match) => match[1]);
  const literals = expressions.flatMap((expression) =>
    [...expression.matchAll(/(["'`])((?:(?!\1)[\s\S])*)\1/g)].map((m) => m[2]),
  );
  return literals
    .map((literal) => literal.replace(/\$\{[^}]*\}/g, INTERPOLATION))
    .flatMap((literal) => literal.split(/\s+/))
    .filter((token) => token && !token.includes(INTERPOLATION));
}

const borrowed = new Map<string, string>();
for (const file of filesUnder(path.join(BUNDLE_SRC, 'src'), /\.tsx?$/)) {
  for (const token of classTokens(readFileSync(file, 'utf8'))) {
    if (!OWN_CLASS.test(token)) {
      borrowed.set(token, path.relative(BUNDLE_SRC, file));
    }
  }
}

const hostSources = HOST_PACKAGES.flatMap((name) =>
  filesUnder(
    realpathSync(path.join(BUNDLE_SRC, 'node_modules', '@plone', name)),
    SOURCE_FILE,
  ),
)
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');

/** Whether Tailwind would emit `token` from the host sources: it must stand as a whole candidate. */
function inHostSources(token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`(?<![\\w:/-])${escaped}(?![\\w:/-]|\\.\\d)`).test(hostSources);
}

describe('borrowed editor utilities', () => {
  it('finds the utilities the sidebar widgets borrow', () => {
    expect(borrowed.has('text-quanta-pigeon')).toBe(true);
  });

  it.each([...borrowed])('%s (%s) occurs in the pinned @plone/* sources', (token) => {
    expect(inHostSources(token)).toBe(true);
  });
});
