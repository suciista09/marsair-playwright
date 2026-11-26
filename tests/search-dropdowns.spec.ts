import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';

// Story 1: flights leave in July and December; trips for the next two years are searchable
const ALL_OPTIONS = [
  'July',
  'December',
  'July (next year)',
  'December (next year)',
  'July (two years from now)',
  'December (two years from now)',
];
const NEXT_TWO_YEARS = ALL_OPTIONS.slice(2);

const dropdowns = [
  { name: 'departing' as const, ids: { months: '@MA-01-03', years: '@MA-01-05', order: '@MA-01-07' } },
  { name: 'returning' as const, ids: { months: '@MA-01-04', years: '@MA-01-06', order: '@MA-01-08' } },
];

test.describe('Search date dropdowns', () => {
  for (const d of dropdowns) {
    test(`The ${d.name} dropdown only shows July and December`, { tag: [d.ids.months, '@medium'] }, async ({ page }) => {
      const labels = await (await new SearchPage(page).open()).optionLabels(d.name);
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        expect(label, `option "${label}"`).toMatch(/^(July|December)\b/);
      }
    });

    test(`The ${d.name} dropdown covers the next two years`, { tag: [d.ids.years, '@medium'] }, async ({ page }) => {
      const labels = await (await new SearchPage(page).open()).optionLabels(d.name);
      expect(labels).toEqual(expect.arrayContaining(NEXT_TWO_YEARS));
    });

    test(`The ${d.name} dropdown options are in chronological order`, { tag: [d.ids.order, '@low'] }, async ({ page }) => {
      const labels = await (await new SearchPage(page).open()).optionLabels(d.name);
      expect(labels).toEqual(ALL_OPTIONS);
    });
  }
});
