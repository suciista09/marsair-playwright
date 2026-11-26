import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';
import { MESSAGES } from '../pages/ResultPage';

// Story 4: return date less than 1 year after departure shows the schedule error
const cases = [
  { id: '@MA-04-01', priority: '@high', name: 'return 5 months after departure', departing: 'July (next year)', returning: 'December (next year)' },
  { id: '@MA-04-02', priority: '@medium', name: 'return same as departure', departing: 'July (next year)', returning: 'July (next year)' },
  { id: '@MA-04-03', priority: '@medium', name: 'return before departure', departing: 'December (next year)', returning: 'July (next year)' },
];

test.describe('Invalid return dates', () => {
  for (const c of cases) {
    test(`Schedule error: ${c.name}`, { tag: [c.id, c.priority] }, async ({ page }) => {
      const result = await (await new SearchPage(page).open()).search(c.departing, c.returning);
      await expect(result.content).toContainText(MESSAGES.scheduleError);
    });
  }

  test('Valid search after the schedule error', { tag: ['@MA-04-04', '@medium'] }, async ({ page }) => {
    const search = new SearchPage(page);

    const error = await (await search.open()).search('July (next year)', 'December (next year)');
    await expect(error.content).toContainText(MESSAGES.scheduleError);

    const result = await (await search.open()).search('July (next year)', 'July (two years from now)');
    await expect(result.content).not.toContainText(MESSAGES.scheduleError);
    await expect(result.content).toContainText(new RegExp(`${MESSAGES.seatsAvailable}|${MESSAGES.noSeats}`.replace(/[.!?()]/g, '\\$&')));
  });
});
