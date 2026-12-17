import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { dateKey, displayDate, dueDateForMonth, monthLabel, parseDate, shiftMonth } from '../finance';
import { styles } from '../styles';

const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const firstMonth = '1900-01';
const lastMonth = '9980-12';

export function DateField({ label, value, onChange, month, compact }: {
  label: string; value: string; onChange: (value: string) => void; month?: string; compact?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(firstMonth);
  const selected = parseDate(value);
  const [year, part] = calendarMonth.split('-').map(Number);
  const offset = new Date(Date.UTC(year, part - 1, 1)).getUTCDay();
  const days = Number(dueDateForMonth(calendarMonth, 31).slice(8));

  function open() {
    const initial = month ?? selected?.slice(0, 7) ?? dateKey(new Date()).slice(0, 7);
    setCalendarMonth(initial < firstMonth ? firstMonth : initial > lastMonth ? lastMonth : initial);
    setVisible(true);
  }

  function select(day: number) {
    onChange(displayDate(`${calendarMonth}-${String(day).padStart(2, '0')}`));
    setVisible(false);
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label}
        accessibilityValue={{ text: value || 'Nenhuma data selecionada' }}
        accessibilityHint="Abre o calendário" onPress={open}
        style={[styles.input, compact ? styles.dateInput : styles.flex, calendar.field]}>
        <Text style={value ? calendar.value : calendar.placeholder}>{value || 'Selecionar data'}</Text>
      </Pressable>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <View style={styles.popupOverlay} accessibilityViewIsModal>
          <View style={[styles.popup, calendar.popup]}>
            <ScrollView>
            <Text accessibilityRole="header" style={styles.popupTitle}>{label}</Text>
            <View style={calendar.monthRow}>
              <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior do calendário"
                disabled={!!month || calendarMonth <= firstMonth}
                onPress={() => setCalendarMonth(shiftMonth(calendarMonth, -1))} style={calendar.arrow}>
                <Text style={[calendar.arrowText, (!!month || calendarMonth <= firstMonth) && styles.disabled]}>‹</Text>
              </Pressable>
              <Text style={calendar.month}>{monthLabel(calendarMonth)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês do calendário"
                disabled={!!month || calendarMonth >= lastMonth}
                onPress={() => setCalendarMonth(shiftMonth(calendarMonth, 1))} style={calendar.arrow}>
                <Text style={[calendar.arrowText, (!!month || calendarMonth >= lastMonth) && styles.disabled]}>›</Text>
              </Pressable>
            </View>
            <View style={calendar.grid}>
              {weekdays.map(day => <Text key={day} style={calendar.weekday}>{day}</Text>)}
              {Array.from({ length: offset }, (_, index) => <View key={`empty-${index}`} style={calendar.cell} />)}
              {Array.from({ length: days }, (_, index) => {
                const day = index + 1;
                const date = `${calendarMonth}-${String(day).padStart(2, '0')}`;
                const active = date === selected;
                return (
                  <View key={date} style={calendar.cell}>
                    <Pressable accessibilityRole="button" accessibilityLabel={`${day} de ${monthLabel(calendarMonth)}`}
                      accessibilityState={{ selected: active }} onPress={() => select(day)}
                      style={[calendar.day, active && calendar.selectedDay]}>
                      <Text style={[calendar.dayText, active && calendar.selectedText]}>{day}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
            <Pressable accessibilityRole="button" onPress={() => setVisible(false)} style={styles.popupCancel}>
              <Text style={styles.popupCancelText}>Cancelar</Text>
            </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const calendar = StyleSheet.create({
  field: { justifyContent: 'center', minWidth: 132 },
  value: { color: '#473c56', fontSize: 15 },
  placeholder: { color: '#756d83', fontSize: 13 },
  popup: { width: '100%', maxWidth: 380 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  month: { color: '#473c56', fontSize: 16, fontWeight: '700', textTransform: 'capitalize' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: '#473c56', fontSize: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  weekday: { width: '14.2857%', textAlign: 'center', color: '#756d83', fontSize: 12, marginBottom: 8 },
  cell: { width: '14.2857%', alignItems: 'center', justifyContent: 'center' },
  day: { width: '100%', maxWidth: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  dayText: { color: '#473c56', fontSize: 14 },
  selectedDay: { backgroundColor: '#473c56' },
  selectedText: { color: '#fff', fontWeight: '700' },
});
