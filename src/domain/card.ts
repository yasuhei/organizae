import { daysInMonth, shiftMonth } from './dates.ts';
import type { Card, Purchase } from './types.ts';

export function firstDueMonth(date: string, card: Card): string {
  const [year, part, day] = date.split('-').map(Number);
  const closingDay = Math.min(card.closingDay, daysInMonth(year, part));
  const closingMonth = shiftMonth(date.slice(0, 7), day > closingDay ? 1 : 0);
  return shiftMonth(closingMonth, card.dueDay <= card.closingDay ? 1 : 0);
}

export function redatePurchase(purchase: Purchase, purchaseDate: string, card: Card): Purchase {
  const startMonth = firstDueMonth(purchaseDate, card);
  const [oldYear, oldMonth] = purchase.startMonth.split('-').map(Number);
  return {
    ...purchase,
    purchaseDate,
    startMonth,
    paidMonths: purchase.paidMonths.map(month => {
      const [year, part] = month.split('-').map(Number);
      return shiftMonth(startMonth, (year - oldYear) * 12 + part - oldMonth);
    }),
  };
}

export function installmentFor(purchase: Purchase, month: string): { number: number; cents: number; remaining: number } | null {
  const [startYear, startPart] = purchase.startMonth.split('-').map(Number);
  const [year, part] = month.split('-').map(Number);
  const index = (year - startYear) * 12 + part - startPart;
  if (index < 0 || index >= purchase.installments) return null;
  const base = Math.floor(purchase.totalCents / purchase.installments);
  const cents = base + (index < purchase.totalCents % purchase.installments ? 1 : 0);
  return { number: index + 1, cents, remaining: purchase.installments - index - 1 };
}
