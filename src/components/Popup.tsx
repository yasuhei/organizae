import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { styles } from '../styles';

export type Dialog = { title: string; message: string } & (
  | { kind: 'error' }
  | { kind: 'delete'; onConfirm: () => void }
);
export type Notify = (title: string, message: string) => void;

export function Popup({ dialog, visible, onClose }: { dialog: Dialog | null; visible: boolean; onClose: () => void }) {
  const confirm = () => {
    if (dialog?.kind !== 'delete') return;
    onClose();
    dialog.onConfirm();
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.popupOverlay} accessibilityViewIsModal>
        <View style={styles.popup}>
          <ScrollView>
            <Text accessibilityRole="header" style={styles.popupTitle}>{dialog?.title}</Text>
            <Text style={styles.popupMessage}>{dialog?.message}</Text>
          </ScrollView>
          <View style={styles.popupActions}>
            {dialog?.kind === 'delete' ? (
              <>
                <Pressable accessibilityRole="button" onPress={onClose} style={styles.popupCancel}>
                  <Text style={styles.popupCancelText}>Cancelar</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={confirm} style={styles.popupDelete}>
                  <Text style={styles.popupActionText}>Excluir</Text>
                </Pressable>
              </>
            ) : (
              <Pressable accessibilityRole="button" onPress={onClose} style={styles.popupPrimary}>
                <Text style={styles.popupActionText}>Entendi</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
