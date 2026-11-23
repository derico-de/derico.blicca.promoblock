/**
 * Lint exists here for one rule: every word the editor shows comes from the
 * catalog in `locales/`. It flags literal JSX text and literal values of the
 * attributes a user reads or hears. Schema titles and other strings passed
 * through `translate()` are not JSX: `test/schema-catalog.test.ts` covers
 * them.
 */
import i18next from 'eslint-plugin-i18next';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser },
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-only',
          'jsx-attributes': { include: ['aria-label', 'alt', 'placeholder', 'title'] },
        },
      ],
    },
  },
];
