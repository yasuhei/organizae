export const categories = ['Água', 'Luz', 'Internet', 'IPTU'] as const;
export type Category = (typeof categories)[number];
export type Bill = { cents: number; paid: boolean; dueDate?: string };
export type FixedCategory = { id: string; name: string };
export type VariableBill = Bill & { id: string; name: string };
export type Card = { closingDay: number; dueDay: number };
export type Purchase = {
  id: string;
  description: string;
  totalCents: number;
  installments: number;
  startMonth: string;
  paidMonths: string[];
  purchaseDate?: string;
};
export type Data = {
  bills: Record<string, Record<string, Bill>>;
  purchases: Purchase[];
  card?: Card;
  fixedCategories?: FixedCategory[];
  variableBills?: Record<string, VariableBill[]>;
};

export const emptyData = (): Data => ({ bills: {}, purchases: [] });
