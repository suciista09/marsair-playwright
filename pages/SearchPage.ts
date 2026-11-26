import { expect, type Locator, type Page } from '@playwright/test';
import { ResultPage } from './ResultPage';

/** Search form on the MarsAir home page. */
export class SearchPage {
  readonly departing: Locator;
  readonly returning: Locator;
  readonly promotionalCode: Locator;
  readonly searchButton: Locator;

  constructor(private readonly page: Page) {
    this.departing = page.locator('#departing');
    this.returning = page.locator('#returning');
    this.promotionalCode = page.locator('#promotional_code');
    this.searchButton = page.locator('input[type="submit"][value="Search"]');
  }

  async open(): Promise<this> {
    await this.page.goto('');
    await expect(this.departing).toBeVisible();
    return this;
  }

  dropdown(name: 'departing' | 'returning'): Locator {
    return name === 'departing' ? this.departing : this.returning;
  }

  /** Visible option labels, without the "Select..." placeholder. */
  async optionLabels(name: 'departing' | 'returning'): Promise<string[]> {
    const options = this.dropdown(name).locator('option:not([value=""])');
    return (await options.allTextContents()).map((text) => text.trim());
  }

  async search(departing: string, returning: string, promoCode?: string): Promise<ResultPage> {
    await this.departing.selectOption({ label: departing });
    await this.returning.selectOption({ label: returning });
    if (promoCode) {
      await this.promotionalCode.fill(promoCode);
    }
    await this.searchButton.click();
    // Wait for the result page, so assertions never read the old form page
    const result = new ResultPage(this.page);
    await expect(result.heading).toBeVisible();
    return result;
  }
}
