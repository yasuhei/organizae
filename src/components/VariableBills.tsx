import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { VariableBill } from '../finance';
import { PLACEHOLDER_COLOR, styles } from '../styles';
import { BillRow, formatDateInput } from './BillRow';
import type { Notify } from './Popup';
import { SectionHeader } from './SectionHeader';

export function VariableBills({ bills, month, today, busy, notify, onAdd, onUpdate, onDelete }: {
  bills: VariableBill[]; month: string; today: string; busy: boolean; notify: Notify;
  onAdd: (name: string, amount: string, due: string) => Promise<boolean>;
  onUpdate: (id: string, changes: Partial<Pick<VariableBill, 'cents' | 'paid' | 'dueDate'>>) => void;
  onDelete: (bill: VariableBill) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [due, setDue] = useState('');

  async function add() {
    if (await onAdd(name, amount, due)) {
      setName('');
      setAmount('');
      setDue('');
    }
  }

  return (
    <>
      <SectionHeader title="Contas avulsas" hint="Despesas que não se repetem todos os meses."
        expanded={expanded} onPress={() => setExpanded(!expanded)} />
      <View style={[styles.card, !expanded && styles.hidden]}>
        {bills.length === 0 && <Text style={styles.empty}>Nenhuma conta avulsa neste mês.</Text>}
        {bills.map(bill => (
          <BillRow key={bill.id} name={bill.name} bill={bill} month={month} today={today} busy={busy} notify={notify}
            onSave={(cents, dueDate) => onUpdate(bill.id, { cents, dueDate })}
            onToggle={() => onUpdate(bill.id, { paid: !bill.paid })}
            onDelete={() => onDelete(bill)} />
        ))}
        <Text style={styles.label}>Nome da conta</Text>
        <TextInput accessibilityLabel="Nome da conta avulsa" value={name} onChangeText={setName}
          placeholder="Ex.: Consulta" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={60} style={styles.input} />
        <Text style={styles.label}>Valor (R$)</Text>
        <View style={styles.inputRow}>
          <TextInput accessibilityLabel="Valor da conta avulsa" value={amount} onChangeText={setAmount}
            keyboardType="decimal-pad" placeholder="0,00" placeholderTextColor={PLACEHOLDER_COLOR} style={[styles.input, styles.compactInput]} />
        </View>
        <Text style={styles.label}>Vencimento</Text>
        <View style={styles.inputRow}>
          <TextInput accessibilityLabel="Vencimento da conta avulsa" value={due}
            onChangeText={text => setDue(formatDateInput(text))} keyboardType="number-pad"
            placeholder="DD/MM/AAAA" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={10} style={[styles.input, styles.dateInput]} />
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => void add()} style={[styles.saveButton, busy && styles.disabled]}>
            <Text style={styles.saveText}>Adicionar</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}
