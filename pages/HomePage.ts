import type { Locator, Page } from '@playwright/test';

export const BOOK_LINK_TEXT = 'Book a ticket to the red planet now!';

export class HomePage {
  readonly bookTicketLink: Locator;
  readonly departing: Locator;

  constructor(private readonly page: Page) {
    this.bookTicketLink = page.getByRole('link', { name: BOOK_LINK_TEXT });
    this.departing = page.locator('#departing');
  }

  async open(): Promise<this> {
    await this.page.goto('');
    return this;
  }
}
