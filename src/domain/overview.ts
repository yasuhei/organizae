import { installmentFor } from './card.ts';
import type { Data } from './types.ts';

export function monthlyOverview(data: Data, month: string) {
  const bills = data.bills[month] ?? {};
  const variableBills = data.variableBills?.[month] ?? [];
  const installments = data.purchases.flatMap(purchase => {
    const installment = installmentFor(purchase, month);
    return installment ? [{ purchase, installment }] : [];
  });
  const billValues = Object.values(bills);
  const total = billValues.reduce((sum, bill) => sum + bill.cents, 0) +
    variableBills.reduce((sum, bill) => sum + bill.cents, 0) +
    installments.reduce((sum, item) => sum + item.installment.cents, 0);
  const paid = billValues.reduce((sum, bill) => sum + (bill.paid ? bill.cents : 0), 0) +
    variableBills.reduce((sum, bill) => sum + (bill.paid ? bill.cents : 0), 0) +
    installments.reduce((sum, item) => sum + (item.purchase.paidMonths.includes(month) ? item.installment.cents : 0), 0);
  return { bills, variableBills, installments, total, paid };
}
