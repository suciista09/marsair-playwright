import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

// Story 3 / AC2
test('Clicking "Book a ticket to the red planet now!" takes the user to the home page', { tag: ['@MA-03-01', '@high'] }, async ({ page }) => {
  const home = await new HomePage(page).open();
  await home.bookTicketLink.click();
  await expect(home.departing).toBeVisible();
});
