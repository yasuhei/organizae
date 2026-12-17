import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { categories } from '../finance';
import type { Bill, FixedCategory } from '../finance';
import { PLACEHOLDER_COLOR, styles } from '../styles';
import { BillRow } from './BillRow';
import type { Notify } from './Popup';
import { SectionHeader } from './SectionHeader';

export function FixedBills({ bills, categories: customCategories, month, today, busy, notify, onAdd, onSave, onToggle, onDelete }: {
  bills: Record<string, Bill>; categories: FixedCategory[]; month: string; today: string; busy: boolean; notify: Notify;
  onAdd: (name: string) => Promise<boolean>;
  onSave: (id: string, cents: number, dueDate: string) => void;
  onToggle: (id: string) => void; onDelete: (category: FixedCategory) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [name, setName] = useState('');

  async function add() {
    if (await onAdd(name)) setName('');
  }

  return (
    <>
      <SectionHeader title="Contas fixas" hint="Informe o valor e o vencimento de cada conta neste mês."
        expanded={expanded} onPress={() => setExpanded(!expanded)} />
      <View style={[styles.card, !expanded && styles.hidden]}>
        {categories.map(category => (
          <BillRow key={`${month}-${category}`} name={category} bill={bills[category]} month={month}
            today={today} busy={busy} notify={notify} onSave={(cents, dueDate) => onSave(category, cents, dueDate)} onToggle={() => onToggle(category)} />
        ))}
        {customCategories.map(category => (
          <BillRow key={`${month}-${category.id}`} name={category.name} bill={bills[category.id]} month={month}
            today={today} busy={busy} notify={notify} onSave={(cents, dueDate) => onSave(category.id, cents, dueDate)}
            onToggle={() => onToggle(category.id)} onDelete={() => onDelete(category)} />
        ))}
        <Text style={styles.label}>Adicionar conta fixa</Text>
        <View style={styles.inputRow}>
          <TextInput accessibilityLabel="Nome da nova conta fixa" value={name} onChangeText={setName}
            placeholder="Ex.: Aluguel" placeholderTextColor={PLACEHOLDER_COLOR} maxLength={60} style={[styles.input, styles.flex]} />
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => void add()} style={[styles.saveButton, busy && styles.disabled]}>
            <Text style={styles.saveText}>Adicionar</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}
