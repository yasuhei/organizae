import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { displayDate, dueDateForMonth, firstDueMonth, money, monthLabel, parseDate } from '../finance';
import type { Card, installmentFor, Purchase } from '../finance';
import { PLACEHOLDER_COLOR, styles } from '../styles';
import { StatusButton } from './BillRow';
import { CardSettings, LegacyPurchase } from './CardFields';
import type { Notify } from './Popup';
import { SectionHeader } from './SectionHeader';

type Installment = { purchase: Purchase; installment: NonNullable<ReturnType<typeof installmentFor>> };

export function CreditCard({ card, installments, legacyPurchases, month, today, busy, notify, onSaveCard, onSaveLegacyDate, onToggle, onDelete, onAdd }: {
  card?: Card; installments: Installment[]; legacyPurchases: Purchase[]; month: string; today: string;
  busy: boolean; notify: Notify; onSaveCard: (card: Card) => void;
  onSaveLegacyDate: (purchase: Purchase, date: string) => void; onToggle: (purchase: Purchase) => void;
  onDelete: (purchase: Purchase) => void;
  onAdd: (description: string, amount: string, count: string, purchaseDate: string) => Promise<boolean>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [count, setCount] = useState('1');
  const [purchaseDate, setPurchaseDate] = useState('');

  async function add() {
    if (await onAdd(description, amount, count, purchaseDate)) {
      setDescription('');
      setAmount('');
      setCount('1');
      setPurchaseDate('');
    }
  }

  return (
    <>
      <SectionHeader title="Cartão de crédito"
        hint={`${installments.length} ${installments.length === 1 ? 'parcela neste mês' : 'parcelas neste mês'}`}
        expanded={expanded} onPress={() => setExpanded(!expanded)} />
      <View style={[styles.card, !expanded && styles.hidden]}>
        <CardSettings card={card} busy={busy} onSave={onSaveCard} notify={notify} />
        {legacyPurchases.length > 0 && (
          <View>
            <Text style={styles.formTitle}>Atualize as compras anteriores</Text>
            <Text style={styles.formHint}>Informe a data de cada compra para recalcular as parcelas. Até lá, os meses anteriores serão mantidos.</Text>
            {legacyPurchases.map(purchase => (
              <LegacyPurchase key={purchase.id} purchase={purchase} busy={busy} hasCard={!!card} notify={notify}
                onSave={date => onSaveLegacyDate(purchase, date)} />
            ))}
          </View>
        )}
        <Text style={styles.formTitle}>Fatura de {monthLabel(month)}</Text>
        {card && <Text style={styles.formHint}>Vencimento: {displayDate(dueDateForMonth(month, card.dueDay))}.</Text>}
        {installments.length === 0 && <Text style={styles.empty}>Nenhuma compra neste mês.</Text>}
        {installments.map(({ purchase, installment }) => (
          <View key={purchase.id} style={styles.purchaseRow}>
            <Text style={styles.billName}>{purchase.description}</Text>
            <Text style={styles.purchaseMeta}>Parcela {installment.number}/{purchase.installments} · {money(installment.cents)}</Text>
            <Text style={styles.purchaseMeta}>Restam {installment.remaining} {installment.remaining === 1 ? 'parcela' : 'parcelas'} após esta</Text>
            <StatusButton name={purchase.description} paid={purchase.paidMonths.includes(month)} month={month} today={today}
              dueDate={card ? dueDateForMonth(month, card.dueDay) : undefined}
              disabled={busy} onPress={() => onToggle(purchase)} />
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => onDelete(purchase)} style={styles.deleteButton}>
              <Text style={styles.deleteText}>Excluir compra</Text>
            </Pressable>
          </View>
        ))}
        <Text style={styles.formTitle}>Adicionar compra</Text>
        <Text style={styles.formHint}>A primeira parcela depende da data da compra e das datas do cartão.</Text>
        <Text style={styles.label}>O que você comprou?</Text>
        <TextInput accessibilityLabel="Descrição da compra" value={description} onChangeText={setDescription}
          placeholder="Ex.: Supermercado" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={100} style={styles.input} />
        <Text style={styles.label}>Data da compra</Text>
        <TextInput accessibilityLabel="Data da compra" value={purchaseDate} onChangeText={setPurchaseDate}
          placeholder="DD/MM/AAAA" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={10} style={styles.input} />
        {card && parseDate(purchaseDate) && (
          <Text style={styles.purchaseMeta}>Primeira parcela: {monthLabel(firstDueMonth(parseDate(purchaseDate)!, card))}.</Text>
        )}
        <View style={styles.formColumns}>
          <View style={styles.flex}>
            <Text style={styles.label}>Valor total (R$)</Text>
            <TextInput accessibilityLabel="Valor total da compra" value={amount} onChangeText={setAmount}
              keyboardType="decimal-pad" placeholder="0,00" placeholderTextColor={PLACEHOLDER_COLOR} style={styles.input} />
          </View>
          <View style={styles.countColumn}>
            <Text style={styles.label}>Parcelas</Text>
            <TextInput accessibilityLabel="Quantidade de parcelas" value={count} onChangeText={setCount}
              keyboardType="number-pad" placeholder="1" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={3} style={styles.input} />
          </View>
        </View>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => void add()} style={[styles.primaryButton, busy && styles.disabled]}>
          <Text style={styles.primaryText}>Adicionar compra</Text>
        </Pressable>
      </View>
    </>
  );
}
