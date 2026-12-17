import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateKey, dueDateForMonth, firstDueMonth, installmentFor, monthlyOverview, parseDate, parseDueDate, parseMoney, paymentStatus, redatePurchase, shiftMonth, isData, emptyData } from '../src/finance.ts';

test('interpreta reais sem arredondamento impreciso', () => {
  assert.equal(parseMoney('1.234,56'), 123456);
  assert.equal(parseMoney('12,3'), 1230);
  for (const value of ['0', '1.23', '-5', '12,345', 'abc']) assert.equal(parseMoney(value), null);
});

test('distribui centavos e atravessa a virada de ano', () => {
  const purchase = { id: '1', description: 'Compra', totalCents: 1000, installments: 3, startMonth: '2026-12', paidMonths: [] };
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
  assert.deepEqual(installmentFor(purchase, '2026-12'), { number: 1, cents: 334, remaining: 2 });
  assert.deepEqual(installmentFor(purchase, '2027-01'), { number: 2, cents: 333, remaining: 1 });
  assert.deepEqual(installmentFor(purchase, '2027-02'), { number: 3, cents: 333, remaining: 0 });
  assert.equal(installmentFor(purchase, '2027-03'), null);
});

test('pagamento prevalece sobre atraso e atraso começa no mês seguinte', () => {
  assert.equal(paymentStatus(false, '2026-12', '2026-12'), 'pending');
  assert.equal(paymentStatus(false, '2026-12', '2027-01'), 'overdue');
  assert.equal(paymentStatus(true, '2026-12', '2027-01'), 'paid');
});

test('contas com vencimento atrasam apenas após o dia e pagamento prevalece', () => {
  const due = '2026-12-17';
  assert.equal(paymentStatus(false, '2026-12', '2026-12-16', due), 'pending');
  assert.equal(paymentStatus(false, '2026-12', '2026-12-17', due), 'pending');
  assert.equal(paymentStatus(false, '2026-12', '2026-12-18', due), 'overdue');
  assert.equal(paymentStatus(true, '2026-12', '2026-12-18', due), 'paid');
  assert.equal(paymentStatus(false, '2026-12', '2027-01-01'), 'overdue');
  assert.equal(dateKey(new Date(2026, 11, 5)), '2026-12-05');
});

test('vencimentos são válidos no mês selecionado e cartão respeita mês curto', () => {
  assert.equal(parseDueDate('29/02/2028', '2028-02'), '2028-02-29');
  assert.equal(parseDueDate('29/02/2027', '2027-02'), null);
  assert.equal(parseDueDate('01/03/2028', '2028-02'), null);
  assert.equal(dueDateForMonth('2027-02', 31), '2027-02-28');
  assert.equal(dueDateForMonth('2028-02', 31), '2028-02-29');
});

test('rejeita dados inválidos em vez de apagá-los', () => {
  assert.equal(isData(emptyData()), true);
  assert.equal(isData({ bills: { '2026-13': {} }, purchases: [] }), false);
  assert.equal(isData({ bills: {}, purchases: [{ id: 'x' }] }), false);
});

test('determina a fatura pelo fechamento e vencimento, inclusive na virada do ano', () => {
  const card = { closingDay: 25, dueDay: 5 };
  assert.equal(firstDueMonth('2026-12-24', card), '2027-01');
  assert.equal(firstDueMonth('2026-12-25', card), '2027-01');
  assert.equal(firstDueMonth('2026-12-26', card), '2027-02');
  assert.equal(firstDueMonth('2026-06-08', { closingDay: 10, dueDay: 20 }), '2026-06');
  assert.equal(firstDueMonth('2026-06-11', { closingDay: 10, dueDay: 20 }), '2026-07');
  assert.equal(firstDueMonth('2026-06-10', { closingDay: 10, dueDay: 10 }), '2026-07');
});

test('valida datas reais e limita fechamento ao último dia do mês', () => {
  assert.equal(parseDate('29/02/2028'), '2028-02-29');
  assert.equal(parseDate('29/02/2027'), null);
  assert.equal(parseDate('31/04/2026'), null);
  assert.equal(parseDate('1/01/2026'), null);
  assert.equal(firstDueMonth('2027-02-28', { closingDay: 31, dueDay: 10 }), '2027-03');
  assert.equal(firstDueMonth('2028-02-29', { closingDay: 28, dueDay: 10 }), '2028-04');
});

test('recalcula compras antigas e preserva pagamentos pelo número da parcela', () => {
  const old = { id: '1', description: 'Compra', totalCents: 1000, installments: 3, startMonth: '2026-12', paidMonths: ['2026-12', '2027-02'] };
  const updated = redatePurchase(old, '2026-12-26', { closingDay: 25, dueDay: 5 });
  assert.equal(updated.startMonth, '2027-02');
  assert.deepEqual(updated.paidMonths, ['2027-02', '2027-04']);
  const changed = redatePurchase(updated, updated.purchaseDate, { closingDay: 28, dueDay: 5 });
  assert.equal(changed.startMonth, '2027-01');
  assert.deepEqual(changed.paidMonths, ['2027-01', '2027-03']);
  assert.equal(isData({ ...emptyData(), card: { closingDay: 28, dueDay: 5 }, purchases: [changed] }), true);
  assert.equal(isData({ ...emptyData(), purchases: [changed] }), false);
});

test('aceita contas fixas personalizadas e contas avulsas sem rejeitar dados antigos', () => {
  const legacy = { bills: { '2026-12': { Água: { cents: 1000, paid: true } } }, purchases: [] };
  assert.equal(isData(legacy), true);
  const data = {
    ...legacy,
    fixedCategories: [{ id: 'fixed-123', name: 'Aluguel' }],
    bills: { '2026-12': { ...legacy.bills['2026-12'], 'fixed-123': { cents: 50000, paid: false } } },
    variableBills: { '2026-12': [{ id: 'variable-1', name: 'Consulta', cents: 12000, paid: true }] },
  };
  assert.equal(isData(data), true);
  assert.equal(isData({ ...data, fixedCategories: [] }), false);
  assert.equal(isData({ ...data, fixedCategories: [{ id: 'fixed-123', name: 'água' }] }), false);
  assert.equal(isData({ ...data, variableBills: { '2026-12': [{ id: 'variable-1', name: 'Consulta', cents: -1, paid: false }] } }), false);
});

test('valida vencimentos sem invalidar contas antigas sem data', () => {
  const data = {
    bills: { '2026-12': { Água: { cents: 1000, paid: false, dueDate: '2026-12-17' } } },
    purchases: [],
    variableBills: { '2026-12': [{ id: 'v1', name: 'Consulta', cents: 500, paid: false, dueDate: '2026-12-31' }] },
  };
  assert.equal(isData(data), true);
  assert.equal(isData({ ...data, bills: { '2026-12': { Água: { cents: 1000, paid: false, dueDate: '2027-01-01' } } } }), false);
  assert.equal(isData({ ...data, bills: {}, variableBills: { '2026-12': [{ id: 'v1', name: 'Consulta', cents: 500, paid: false, dueDate: '2026-02-30' }] } }), false);
});

test('resumo mensal combina contas e parcelas sem incluir outros meses', () => {
  const data = {
    bills: { '2026-12': { Água: { cents: 1000, paid: true } }, '2027-01': { Luz: { cents: 9999, paid: false } } },
    variableBills: { '2026-12': [{ id: 'v1', name: 'Consulta', cents: 2000, paid: false }] },
    purchases: [{ id: 'p1', description: 'Compra', totalCents: 900, installments: 3, startMonth: '2026-12', paidMonths: ['2026-12'] }],
  };
  const result = monthlyOverview(data, '2026-12');
  assert.equal(result.total, 3300);
  assert.equal(result.paid, 1300);
  assert.equal(result.installments.length, 1);
  assert.equal(monthlyOverview(data, '2027-02').total, 300);
});
