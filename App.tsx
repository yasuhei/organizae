import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  AppState, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  SafeAreaView, ScrollView, Text, View,
} from 'react-native';
import { CreditCard } from './src/components/CreditCard';
import { FixedBills } from './src/components/FixedBills';
import { LoadingScreen } from './src/components/LoadingScreen';
import type { Dialog } from './src/components/Popup';
import { Popup } from './src/components/Popup';
import { VariableBills } from './src/components/VariableBills';
import type { Card, FixedCategory, Purchase, VariableBill } from './src/finance';
import {
  categories, dateKey, firstDueMonth,
  money, monthKey, monthLabel,
  monthlyOverview,
  parseDate, parseDueDate, parseMoney, redatePurchase, shiftMonth,
} from './src/finance';
import { useFinanceData } from './src/hooks/useFinanceData';
import { styles } from './src/styles';

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function App() {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [today, setToday] = useState(() => dateKey(new Date()));
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const [showOpening, setShowOpening] = useState(Platform.OS === 'web');

  function notify(title: string, message: string) {
    Keyboard.dismiss();
    setDialog({ kind: 'error', title, message });
    setDialogVisible(true);
  }

  function confirmDelete(title: string, message: string, onConfirm: () => void) {
    Keyboard.dismiss();
    setDialog({ kind: 'delete', title, message, onConfirm });
    setDialogVisible(true);
  }

  const { data, loading, loadError, busy, load, save } = useFinanceData(notify);

  useEffect(() => {
    const refresh = () => setToday(dateKey(new Date()));
    const timer = setInterval(refresh, 60000);
    const subscription = AppState.addEventListener('change', refresh);
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const timer = setTimeout(() => setShowOpening(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (loading || (showOpening && !loadError)) return <LoadingScreen />;

  if (loadError || !data) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorTitle}>Não foi possível carregar suas contas.</Text>
        <Text style={styles.muted}>Seus dados não foram substituídos. Tente novamente.</Text>
        <Pressable accessibilityRole="button" onPress={() => void load()} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Tentar novamente</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const current = data;
  const { bills, variableBills, installments, total, paid } = monthlyOverview(current, month);
  const legacyPurchases = data.purchases.filter(purchase => !purchase.purchaseDate);

  function saveBill(category: string, cents: number, dueDate: string) {
    void save({
      ...current,
      bills: { ...current.bills, [month]: { ...bills, [category]: { cents, dueDate, paid: bills[category]?.paid ?? false } } },
    });
  }

  function toggleBill(category: string) {
    const bill = bills[category];
    if (!bill) return;
    void save({ ...current, bills: { ...current.bills, [month]: { ...bills, [category]: { ...bill, paid: !bill.paid } } } });
  }

  async function addFixedCategory(input: string): Promise<boolean> {
    const name = input.trim();
    if (!name) {
      notify('Nome necessário', 'Informe o nome da conta fixa.');
      return false;
    }
    if ([...categories, ...(current.fixedCategories ?? []).map(item => item.name)]
      .some(item => item.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'))) {
      notify('Conta já cadastrada', 'Escolha outro nome para a conta fixa.');
      return false;
    }
    const category = { id: newId('fixed'), name };
    return save({ ...current, fixedCategories: [...(current.fixedCategories ?? []), category] });
  }

  function deleteFixedCategory(category: FixedCategory) {
    confirmDelete('Excluir conta fixa?', `A conta "${category.name}" e seus valores e pagamentos de todos os meses serão excluídos.`, () => {
      const updatedBills = Object.fromEntries(Object.entries(current.bills).map(([key, entries]) => {
        const remaining = { ...entries };
        delete remaining[category.id];
        return [key, remaining];
      }));
      void save({ ...current, bills: updatedBills, fixedCategories: (current.fixedCategories ?? []).filter(item => item.id !== category.id) });
    });
  }

  async function addVariableBill(input: string, amount: string, due: string): Promise<boolean> {
    const name = input.trim();
    const cents = parseMoney(amount);
    const dueDate = parseDueDate(due, month);
    if (!name) {
      notify('Nome necessário', 'Informe o nome da conta avulsa.');
      return false;
    }
    if (cents === null) {
      notify('Valor inválido', 'Informe um valor maior que zero, por exemplo 125,90.');
      return false;
    }
    if (!dueDate) {
      notify('Vencimento inválido', `Informe uma data válida de ${monthLabel(month)}, no formato DD/MM/AAAA.`);
      return false;
    }
    const bill = { id: newId('variable'), name, cents, dueDate, paid: false };
    return save({ ...current, variableBills: { ...current.variableBills, [month]: [...variableBills, bill] } });
  }

  function updateVariableBill(id: string, changes: Partial<Pick<VariableBill, 'cents' | 'paid' | 'dueDate'>>) {
    void save({
      ...current,
      variableBills: { ...current.variableBills, [month]: variableBills.map(bill => bill.id === id ? { ...bill, ...changes } : bill) },
    });
  }

  function deleteVariableBill(bill: VariableBill) {
    confirmDelete('Excluir conta avulsa?', `A conta "${bill.name}" será excluída deste mês.`, () => {
      void save({ ...current, variableBills: { ...current.variableBills, [month]: variableBills.filter(item => item.id !== bill.id) } });
    });
  }

  function togglePurchase(purchase: Purchase) {
    const paidMonths = purchase.paidMonths.includes(month)
      ? purchase.paidMonths.filter(item => item !== month)
      : [...purchase.paidMonths, month];
    void save({ ...current, purchases: current.purchases.map(item => item.id === purchase.id ? { ...item, paidMonths } : item) });
  }

  function saveCard(card: Card) {
    void save({
      ...current,
      card,
      purchases: current.purchases.map(purchase => purchase.purchaseDate
        ? redatePurchase(purchase, purchase.purchaseDate, card) : purchase),
    });
  }

  function saveLegacyDate(purchase: Purchase, date: string) {
    if (!current.card) {
      notify('Configure o cartão', 'Salve primeiro os dias de fechamento e vencimento.');
      return;
    }
    const updated = redatePurchase(purchase, date, current.card);
    void save({ ...current, purchases: current.purchases.map(item => item.id === purchase.id ? updated : item) });
  }

  async function addPurchase(description: string, amount: string, count: string, purchaseDate: string): Promise<boolean> {
    const cents = parseMoney(amount);
    const number = Number(count);
    const date = parseDate(purchaseDate);
    if (!current.card) {
      notify('Configure o cartão', 'Salve primeiro os dias de fechamento e vencimento.');
      return false;
    }
    if (!description.trim()) {
      notify('Descrição necessária', 'Informe o que você comprou.');
      return false;
    }
    if (!date) {
      notify('Data inválida', 'Informe uma data válida no formato DD/MM/AAAA.');
      return false;
    }
    if (cents === null) {
      notify('Valor inválido', 'Informe o valor total da compra, por exemplo 125,90.');
      return false;
    }
    if (!/^\d+$/.test(count) || !Number.isInteger(number) || number < 1 || number > 120 || number > cents) {
      notify('Parcelas inválidas', 'Informe de 1 a 120 parcelas, com valor mínimo de um centavo por parcela.');
      return false;
    }
    const purchase: Purchase = {
      id: newId('purchase'),
      description: description.trim(), totalCents: cents, installments: number,
      purchaseDate: date, startMonth: firstDueMonth(date, current.card), paidMonths: [],
    };
    return save({ ...current, purchases: [...current.purchases, purchase] });
  }

  function deletePurchase(purchase: Purchase) {
    confirmDelete('Excluir compra?', `Todas as parcelas e pagamentos de "${purchase.description}" serão removidos.`, () =>
      void save({ ...current, purchases: current.purchases.filter(item => item.id !== purchase.id) }));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Popup dialog={dialog} visible={dialogVisible} onClose={() => setDialogVisible(false)} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brandHeading}>
            <Image source={require('./assets/organizae-icon.png')} style={styles.brandIcon}
              accessible={false} />
            <Text style={styles.title}>Organizaê</Text>
          </View>
          <Text style={styles.subtitle}>Suas contas, em um só lugar.</Text>

          <View style={styles.monthPicker}>
            <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior" disabled={busy || month <= '1900-01'} onPress={() => setMonth(shiftMonth(month, -1))} style={styles.monthArrow}>
              <Text style={styles.arrowText}>‹</Text>
            </Pressable>
            <Text style={styles.monthText}>{monthLabel(month)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" disabled={busy || month >= '9990-01'} onPress={() => setMonth(shiftMonth(month, 1))} style={styles.monthArrow}>
              <Text style={styles.arrowText}>›</Text>
            </Pressable>
          </View>

          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>TOTAL DO MÊS</Text>
            <Text style={styles.summaryValue}>{money(total)}</Text>
            <View style={styles.summaryDetails}>
              <Text style={styles.summaryDetail}>Pago {money(paid)}</Text>
              <Text style={styles.summaryDetail}>Em aberto {money(total - paid)}</Text>
            </View>
          </View>

          <FixedBills bills={bills} categories={data.fixedCategories ?? []} month={month} today={today} busy={busy}
            notify={notify} onAdd={addFixedCategory} onSave={saveBill} onToggle={toggleBill} onDelete={deleteFixedCategory} />
          <VariableBills bills={variableBills} month={month} today={today} busy={busy} notify={notify}
            onAdd={addVariableBill} onUpdate={updateVariableBill} onDelete={deleteVariableBill} />
          <CreditCard card={data.card} installments={installments} legacyPurchases={legacyPurchases} month={month}
            today={today} busy={busy} notify={notify} onSaveCard={saveCard} onSaveLegacyDate={saveLegacyDate}
            onToggle={togglePurchase} onDelete={deletePurchase} onAdd={addPurchase} />
          <Text style={styles.footer}>Seus dados são armazenados somente neste aparelho.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

