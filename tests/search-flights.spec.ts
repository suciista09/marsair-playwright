import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';
import { MESSAGES } from '../pages/ResultPage';

// Story 1: search shows seat availability for the chosen trip
const cases = [
  { id: '@MA-01-01', name: 'seats available', departing: 'July', returning: 'July (next year)', message: MESSAGES.seatsAvailable },
  { id: '@MA-01-02', name: 'no seats available', departing: 'December', returning: 'December (next year)', message: MESSAGES.noSeats },
];

test.describe('Search for flights to Mars', () => {
  for (const c of cases) {
    test(`Search shows ${c.name}`, { tag: [c.id, '@high'] }, async ({ page }) => {
      const result = await new SearchPage(page).open().then((s) => s.search(c.departing, c.returning));
      await expect(result.content).toContainText(c.message);
    });
  }
});
