export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function dateKey(date: Date): string {
  return `${monthKey(date)}-${String(date.getDate()).padStart(2, '0')}`;
}

export function shiftMonth(month: string, offset: number): string {
  const [year, part] = month.split('-').map(Number);
  const index = year * 12 + part - 1 + offset;
  return `${String(Math.floor(index / 12)).padStart(4, '0')}-${String(index % 12 + 1).padStart(2, '0')}`;
}

export function monthLabel(month: string): string {
  const [year, part] = month.split('-').map(Number);
  return new Date(year, part - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

export function parseDate(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const [, day, month, year] = match;
  const y = Number(year), m = Number(month), d = Number(day);
  if (y < 1900 || y > 9980 || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
  return `${year}-${month}-${day}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function dueDateForMonth(month: string, day: number): string {
  const [year, part] = month.split('-').map(Number);
  return `${month}-${String(Math.min(day, daysInMonth(year, part))).padStart(2, '0')}`;
}

export function displayDate(date: string): string {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
}

export function parseDueDate(value: string, month: string): string | null {
  const date = parseDate(value);
  return date && date.slice(0, 7) === month ? date : null;
}

export function paymentStatus(paid: boolean, month: string, today: string, dueDate?: string): 'paid' | 'overdue' | 'pending' {
  return paid ? 'paid' : (dueDate ? dueDate < today : month < today.slice(0, 7)) ? 'overdue' : 'pending';
}
