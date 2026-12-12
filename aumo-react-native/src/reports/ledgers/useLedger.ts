import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { SingleFlight } from '../../network/singleFlight';
import { SessionExpiredError } from '../../network/sessionExpiredHandler';
import { ledgersApi, type LedgerResponse } from './ledgersApi';

// Padanan GeneralLedgerPermanentViewModel / GeneralLedgerTemporaryViewModel.
// Permanent: Assets, Liabilities, Equity. Temporary: akun laba rugi.
// Bila gagal, laporan lama dipertahankan dan pesan galat ditampilkan.
export function useLedger(isTemporary: boolean) {
  const [report, setReport] = useState<LedgerResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const flight = useRef(new SingleFlight()).current;

  const load = useCallback(() => {
    flight.launch(async (signal) => {
      setIsLoading(true);
      try {
        const result = await ledgersApi.load(isTemporary);
        if (signal.aborted) return;
        if (result.ok) {
          setReport(result.report);
          setErrorMessage(null);
        } else {
          setErrorMessage(result.message);
        }
      } catch (error) {
        if (!(error instanceof SessionExpiredError)) throw error;
      } finally {
        setIsLoading(false);
      }
    });
  }, [flight, isTemporary]);

  useFocusEffect(load);
  return { report, isLoading, errorMessage };
}
