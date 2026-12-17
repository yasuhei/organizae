import { displayDate, parseDate, parseDueDate } from './dates.ts';
import { categories } from './types.ts';
import type { Data } from './types.ts';

export function isData(value: unknown): value is Data {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  if (!data.bills || typeof data.bills !== 'object' || Array.isArray(data.bills) || !Array.isArray(data.purchases)) return false;
  if (data.card !== undefined) {
    if (!data.card || typeof data.card !== 'object' || Array.isArray(data.card)) return false;
    const card = data.card as Record<string, unknown>;
    if (![card.closingDay, card.dueDay].every(day => typeof day === 'number' && Number.isInteger(day) && day >= 1 && day <= 31)) return false;
  }
  const validMonth = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
  const validCents = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0 && v <= 100000000000;
  const validDueDate = (date: unknown, month: string): boolean =>
    date === undefined || (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && parseDueDate(displayDate(date), month) === date);
  const fixedIds = new Set<string>();
  const fixedNames = new Set<string>(categories.map(name => name.toLocaleLowerCase('pt-BR')));
  if (data.fixedCategories !== undefined) {
    if (!Array.isArray(data.fixedCategories)) return false;
    for (const item of data.fixedCategories) {
      if (!item || typeof item !== 'object') return false;
      const category = item as Record<string, unknown>;
      if (typeof category.id !== 'string' || !/^fixed-[a-z0-9-]+$/.test(category.id) || fixedIds.has(category.id) ||
        typeof category.name !== 'string' || !category.name.trim() || category.name.length > 60 ||
        fixedNames.has(category.name.trim().toLocaleLowerCase('pt-BR'))) return false;
      fixedIds.add(category.id);
      fixedNames.add(category.name.trim().toLocaleLowerCase('pt-BR'));
    }
  }
  for (const [month, entries] of Object.entries(data.bills)) {
    if (!validMonth(month) || !entries || typeof entries !== 'object' || Array.isArray(entries)) return false;
    for (const [category, bill] of Object.entries(entries)) {
      if ((!categories.some(item => item === category) && !fixedIds.has(category)) || !bill || typeof bill !== 'object') return false;
      const b = bill as Record<string, unknown>;
      if (!validCents(b.cents) || typeof b.paid !== 'boolean' || !validDueDate(b.dueDate, month)) return false;
    }
  }
  if (data.variableBills !== undefined) {
    if (!data.variableBills || typeof data.variableBills !== 'object' || Array.isArray(data.variableBills)) return false;
    const variableIds = new Set<string>();
    for (const [month, entries] of Object.entries(data.variableBills)) {
      if (!validMonth(month) || !Array.isArray(entries)) return false;
      for (const item of entries) {
        if (!item || typeof item !== 'object') return false;
        const bill = item as Record<string, unknown>;
        if (typeof bill.id !== 'string' || !bill.id || variableIds.has(bill.id) ||
          typeof bill.name !== 'string' || !bill.name.trim() || bill.name.length > 60 ||
          !validCents(bill.cents) || typeof bill.paid !== 'boolean' || !validDueDate(bill.dueDate, month)) return false;
        variableIds.add(bill.id);
      }
    }
  }
  const ids = new Set<string>();
  for (const item of data.purchases) {
    if (!item || typeof item !== 'object') return false;
    const p = item as Record<string, unknown>;
    if (typeof p.id !== 'string' || !p.id || ids.has(p.id) || typeof p.description !== 'string' || !p.description.trim() ||
      !validCents(p.totalCents) || typeof p.installments !== 'number' || !Number.isInteger(p.installments) ||
      p.installments < 1 || p.installments > 120 || p.installments > p.totalCents || !validMonth(p.startMonth) ||
      !Array.isArray(p.paidMonths) || !p.paidMonths.every(validMonth)) return false;
    if (p.purchaseDate !== undefined) {
      if (typeof p.purchaseDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.purchaseDate) ||
        parseDate(`${p.purchaseDate.slice(8, 10)}/${p.purchaseDate.slice(5, 7)}/${p.purchaseDate.slice(0, 4)}`) !== p.purchaseDate || !data.card) return false;
    }
    ids.add(p.id);
  }
  return true;
}
