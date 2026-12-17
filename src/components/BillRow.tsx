import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { displayDate, money, monthLabel, parseDueDate, parseMoney, paymentStatus } from '../finance';
import type { Bill } from '../finance';
import { PLACEHOLDER_COLOR, styles } from '../styles';
import type { Notify } from './Popup';
import { Chevron } from './SectionHeader';

export function formatDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('/');
}

export function StatusButton({ paid, month, today, dueDate, disabled, onPress, name }: {
  paid: boolean; month: string; today: string; dueDate?: string; disabled: boolean; onPress: () => void; name: string;
}) {
  const status = paymentStatus(paid, month, today, dueDate);
  const label = status === 'paid' ? 'Pago' : status === 'overdue' ? 'Atrasado' : 'Pendente';
  return (
    <View style={styles.statusRow}>
      <View style={[styles.statusBadge, styles[status]]}>
        <Text style={[styles.statusLabel, styles[`${status}Text`]]}>{label}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}: ${label}. ${paid ? 'Desfazer pagamento' : 'Marcar como paga'}`}
        disabled={disabled}
        onPress={onPress}
        style={[styles.payButton, disabled && styles.disabled]}
      >
        <Text style={styles.payButtonText}>{paid ? 'Desfazer' : 'Marcar como paga'}</Text>
      </Pressable>
    </View>
  );
}

export function BillRow({ name, bill, month, today, busy, onSave, onToggle, onDelete, notify }: {
  name: string; bill?: Bill; month: string; today: string; busy: boolean;
  onSave: (cents: number, dueDate: string) => void; onToggle: () => void; onDelete?: () => void; notify: Notify;
}) {
  const [value, setValue] = useState(bill ? `${Math.floor(bill.cents / 100)},${String(bill.cents % 100).padStart(2, '0')}` : '');
  const [due, setDue] = useState(bill?.dueDate ? displayDate(bill.dueDate) : '');
  const [expanded, setExpanded] = useState(false);
  const status = bill ? paymentStatus(bill.paid, month, today, bill.dueDate) : undefined;
  const statusLabel = status === 'paid' ? 'Pago' : status === 'overdue' ? 'Atrasado' : 'Pendente';
  const save = () => {
    const cents = parseMoney(value);
    if (cents === null) {
      notify('Valor inválido', 'Informe um valor maior que zero, por exemplo 125,90.');
      return;
    }
    const dueDate = parseDueDate(due, month);
    if (!dueDate) {
      notify('Vencimento inválido', `Informe uma data válida de ${monthLabel(month)}, no formato DD/MM/AAAA.`);
      return;
    }
    onSave(cents, dueDate);
  };
  return (
    <View style={styles.billRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)} style={styles.billToggle}>
        <View style={styles.flex}>
          <Text style={styles.billName}>{name}</Text>
          {bill && status ? (
            <Text style={styles.billSummary}>
              {money(bill.cents)} · <Text style={styles[`${status}Text`]}>{statusLabel}</Text>{!bill.dueDate ? ' · Sem vencimento' : ''}
            </Text>
          ) : <Text style={styles.billSummary}>Não informado</Text>}
        </View>
        <Chevron expanded={expanded} />
      </Pressable>
      <View style={!expanded && styles.hidden}>
        {bill && !bill.dueDate && <Text style={styles.missingDue}>Informe o vencimento desta conta.</Text>}
        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel={`Valor de ${name}`}
            value={value}
            onChangeText={setValue}
            placeholder="Ex.: 125,90"
            placeholderTextColor={PLACEHOLDER_COLOR}
            keyboardType="decimal-pad"
            style={[styles.input, styles.compactInput]}
          />
          <TextInput accessibilityLabel={`Vencimento de ${name}`} value={due}
            onChangeText={text => setDue(formatDateInput(text))} keyboardType="number-pad"
            placeholder="DD/MM/AAAA" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={10} style={[styles.input, styles.dateInput]} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Salvar ${name}`} disabled={busy} onPress={save} style={[styles.saveButton, busy && styles.disabled]}>
            <Text style={styles.saveText}>Salvar</Text>
          </Pressable>
        </View>
        {bill && (
          <StatusButton name={name} paid={bill.paid} month={month} today={today} dueDate={bill.dueDate} disabled={busy} onPress={onToggle} />
        )}
        {onDelete && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Excluir ${name}`} disabled={busy} onPress={onDelete} style={styles.deleteButton}>
            <Text style={styles.deleteText}>Excluir</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
