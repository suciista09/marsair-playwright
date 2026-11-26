import type { Locator, Page } from '@playwright/test';

export const MESSAGES = {
  seatsAvailable: 'Seats available! Call 0800 MARSAIR to book!',
  noSeats: 'Sorry, there are no more seats available.',
  scheduleError: 'Unfortunately, this schedule is not possible. Please try again.',
  promoUsed: (code: string, discount: number) => `Promotional code ${code} used: ${discount}% discount!`,
  promoInvalid: (code: string) => `Sorry, code ${code} is not valid`,
};

/** Search result page. TODO: narrow #content once the result HTML is known. */
export class ResultPage {
  readonly heading: Locator;
  readonly content: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Search Results' });
    this.content = page.locator('#content');
  }
}
