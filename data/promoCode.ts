/**
 * Promo code test data and oracle, from the acceptance criteria:
 * format XX9-XXX-999, first digit = discount (1-9 => 10%-90%),
 * last digit = (sum of the first three digits) mod 10.
 */
import { randomInt } from 'node:crypto';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const VALID = /^[A-Z]{2}[1-9]-[A-Z]{3}-\d{3}$/;

const letters = (n: number) => Array.from({ length: n }, () => LETTERS[randomInt(LETTERS.length)]).join('');
const digit = (min = 0) => randomInt(min, 10);

function build(discountDigit: number, d2: number, d3: number, check: number): string {
  return `${letters(2)}${discountDigit}-${letters(3)}-${d2}${d3}${check}`;
}

export function validCode(): string {
  const d1 = digit(1), d2 = digit(), d3 = digit();
  return build(d1, d2, d3, (d1 + d2 + d3) % 10);
}

export function codeWithWrongCheckDigit(): string {
  const d1 = digit(1), d2 = digit(), d3 = digit();
  const correct = (d1 + d2 + d3) % 10;
  return build(d1, d2, d3, (correct + 1 + randomInt(9)) % 10);
}

export function codeWithZeroDiscount(): string {
  const d2 = digit(), d3 = digit();
  return build(0, d2, d3, (d2 + d3) % 10);
}

export function codeWithoutDashes(): string {
  return validCode().replace(/-/g, '');
}

export const invalidGenerators = [codeWithWrongCheckDigit, codeWithZeroDiscount, codeWithoutDashes];

export function discountOf(code: string): number {
  return Number(code.charAt(2)) * 10;
}

export function isValid(code: string): boolean {
  if (!VALID.test(code)) return false;
  const d = code.replace(/\D/g, '').split('').map(Number); // [d1, d2, d3, check]
  return (d[0] + d[1] + d[2]) % 10 === d[3];
}
