import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { money, monthLabel, parseDate } from '../finance';
import type { Card, Purchase } from '../finance';
import { PLACEHOLDER_COLOR, styles } from '../styles';
import type { Notify } from './Popup';

export function CardSettings({ card, busy, onSave, notify }: {
  card?: Card; busy: boolean; onSave: (card: Card) => void; notify: Notify;
}) {
  const [closing, setClosing] = useState(card ? String(card.closingDay) : '');
  const [due, setDue] = useState(card ? String(card.dueDay) : '');
  function submit() {
    const closingDay = Number(closing), dueDay = Number(due);
    if (!/^\d{1,2}$/.test(closing) || !/^\d{1,2}$/.test(due) ||
      closingDay < 1 || closingDay > 31 || dueDay < 1 || dueDay > 31) {
      notify('Dias inválidos', 'Informe dias entre 1 e 31 para o fechamento e o vencimento.');
      return;
    }
    onSave({ closingDay, dueDay });
  }
  return (
    <View>
      <Text style={styles.formTitle}>Datas do cartão</Text>
      <Text style={styles.formHint}>Alterar estas datas recalcula as compras com data informada.</Text>
      <View style={styles.formColumns}>
        <View style={styles.flex}>
          <Text style={styles.label}>Dia do fechamento</Text>
          <TextInput accessibilityLabel="Dia do fechamento" value={closing} onChangeText={setClosing}
            keyboardType="number-pad" placeholder="Ex.: 25" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={2} style={styles.input} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.label}>Dia do vencimento</Text>
          <TextInput accessibilityLabel="Dia do vencimento" value={due} onChangeText={setDue}
            keyboardType="number-pad" placeholder="Ex.: 5" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={2} style={styles.input} />
        </View>
      </View>
      <Pressable accessibilityRole="button" disabled={busy} onPress={submit} style={[styles.primaryButton, busy && styles.disabled]}>
        <Text style={styles.primaryText}>Salvar datas do cartão</Text>
      </Pressable>
    </View>
  );
}

export function LegacyPurchase({ purchase, busy, hasCard, onSave, notify }: {
  purchase: Purchase; busy: boolean; hasCard: boolean; onSave: (date: string) => void; notify: Notify;
}) {
  const [date, setDate] = useState('');
  function submit() {
    const parsed = parseDate(date);
    if (!parsed) {
      notify('Data inválida', 'Informe uma data válida no formato DD/MM/AAAA.');
      return;
    }
    onSave(parsed);
  }
  return (
    <View style={styles.purchaseRow}>
      <Text style={styles.billName}>{purchase.description}</Text>
      <Text style={styles.purchaseMeta}>Primeira parcela atual: {monthLabel(purchase.startMonth)} · {money(purchase.totalCents)}</Text>
      <Text style={styles.label}>Data da compra</Text>
      <View style={styles.inputRow}>
        <TextInput accessibilityLabel={`Data da compra ${purchase.description}`} value={date} onChangeText={setDate}
          placeholder="DD/MM/AAAA" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={10} style={[styles.input, styles.flex]} />
        <Pressable accessibilityRole="button" disabled={busy || !hasCard} onPress={submit} style={[styles.saveButton, (busy || !hasCard) && styles.disabled]}>
          <Text style={styles.saveText}>Salvar</Text>
        </Pressable>
      </View>
    </View>
  );
}
