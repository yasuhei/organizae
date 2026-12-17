import { Pressable, Text, View } from 'react-native';
import { styles } from '../styles';

export function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <View style={styles.chevronContainer}>
      <View style={[styles.chevron, expanded && styles.chevronUp]} />
    </View>
  );
}

export function SectionHeader({ title, hint, expanded, onPress }: {
  title: string; hint: string; expanded: boolean; onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded }}
      onPress={onPress} style={styles.sectionToggle}>
      <View style={styles.flex}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionHint}>{hint}</Text>
      </View>
      <Chevron expanded={expanded} />
    </Pressable>
  );
}
