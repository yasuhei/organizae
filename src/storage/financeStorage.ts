import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyData, isData } from '../finance';
import type { Data } from '../finance';

const STORAGE_KEY = '@minhas-contas/data-v1';

export async function loadFinanceData(): Promise<Data> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (saved === null) return emptyData();
  const parsed: unknown = JSON.parse(saved);
  if (!isData(parsed)) throw new Error('Dados inválidos');
  return parsed;
}

export async function saveFinanceData(data: Data): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
