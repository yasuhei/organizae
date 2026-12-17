import { useCallback, useEffect, useRef, useState } from 'react';
import type { Data } from '../finance';
import { loadFinanceData, saveFinanceData } from '../storage/financeStorage';

export function useFinanceData(onError: (title: string, message: string) => void) {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setData(await loadFinanceData());
    } catch (error) {
      console.error('Não foi possível carregar os dados:', error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function save(next: Data): Promise<boolean> {
    if (writing.current) return false;
    writing.current = true;
    setBusy(true);
    try {
      await saveFinanceData(next);
      setData(next);
      return true;
    } catch (error) {
      console.error('Não foi possível salvar os dados:', error);
      onError('Erro ao salvar', 'Não foi possível salvar a alteração. Tente novamente.');
      return false;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  return { data, loading, loadError, busy, load, save };
}
