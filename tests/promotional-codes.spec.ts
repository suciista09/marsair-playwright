import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';
import { MESSAGES } from '../pages/ResultPage';
import { validCode, invalidGenerators, discountOf, isValid } from '../data/promoCode';

// Story 2: promotional codes
// Assumptions: first digit 1-9 (0 invalid), uppercase only, exact format XX9-XXX-999 with a correct check digit
const DEPARTING = 'July';
const RETURNING = 'July (next year)';

const staticCases = [
  { id: '@MA-02-01', name: 'valid code from the acceptance criteria', code: 'AF3-FJK-418', message: MESSAGES.promoUsed('AF3-FJK-418', 30) },
  { id: '@MA-02-02', name: 'valid code where the digit sum is 10', code: 'JJ5-OPQ-320', message: MESSAGES.promoUsed('JJ5-OPQ-320', 50) },
  { id: '@MA-02-07', name: 'invalid code with a wrong check digit', code: 'AF3-FJK-419', message: MESSAGES.promoInvalid('AF3-FJK-419') },
  { id: '@MA-02-08', name: 'invalid code where the sum is not taken modulo 10', code: 'JJ5-OPQ-321', message: MESSAGES.promoInvalid('JJ5-OPQ-321') },
  { id: '@MA-02-15', name: 'search without a promotional code', code: '', message: 'Seats available' },
];

test.describe('Promotional codes', () => {
  for (const c of staticCases) {
    test(`Promo: ${c.name}`, { tag: [c.id, '@high'] }, async ({ page }) => {
      const result = await (await new SearchPage(page).open()).search(DEPARTING, RETURNING, c.code);
      await expect(result.content).toContainText(c.message);
    });
  }

  test('Randomly generated valid codes give the right discount', { tag: ['@MA-02-dynamic-valid', '@high'] }, async ({ page }, testInfo) => {
    for (let i = 1; i <= 3; i++) {
      const code = validCode();
      expect(isValid(code), `generator produced a valid code: ${code}`).toBe(true);
      testInfo.annotations.push({ type: `code ${i}`, description: `${code} -> ${discountOf(code)}%` });

      await test.step(`Code ${i}: ${code}`, async () => {
        const result = await (await new SearchPage(page).open()).search(DEPARTING, RETURNING, code);
        await expect.soft(result.content).toContainText(MESSAGES.promoUsed(code, discountOf(code)));
      });
    }
  });

  test('Randomly generated invalid codes are rejected', { tag: ['@MA-02-dynamic-invalid', '@high'] }, async ({ page }, testInfo) => {
    for (const [i, generate] of invalidGenerators.entries()) {
      const code = generate();
      expect(isValid(code), `generator produced an invalid code: ${code}`).toBe(false);
      testInfo.annotations.push({ type: `code ${i + 1}`, description: `${code} (${generate.name})` });

      await test.step(`Code ${i + 1}: ${code}`, async () => {
        const result = await (await new SearchPage(page).open()).search(DEPARTING, RETURNING, code);
        await expect.soft(result.content).toContainText(MESSAGES.promoInvalid(code));
      });
    }
  });
});
