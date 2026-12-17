import { ActivityIndicator, Image, SafeAreaView, StyleSheet, Text } from 'react-native';

export function LoadingScreen() {
  return (
    <SafeAreaView style={styles.container} accessibilityLabel="Organizaê, carregando suas contas">
      <Image source={require('../../assets/organizae-logo.png')} style={styles.logo}
        resizeMode="contain" accessibilityLabel="Logo Organizaê: uma carteira com marca de verificação" />
      <Text style={styles.tagline}>Suas contas, em um só lugar.</Text>
      <ActivityIndicator size="small" color="#473c56" style={styles.spinner} />
      <Text style={styles.loading}>Carregando suas contas...</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f8f6fc' },
  logo: { width: 280, height: 280, maxWidth: '100%' },
  tagline: { color: '#756d83', fontSize: 15, textAlign: 'center', marginTop: -32 },
  spinner: { marginTop: 32 },
  loading: { color: '#756d83', fontSize: 13, marginTop: 10 },
});
