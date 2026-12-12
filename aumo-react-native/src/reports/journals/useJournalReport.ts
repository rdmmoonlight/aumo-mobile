import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { SingleFlight } from '../../network/singleFlight';
import { useSnackbar } from '../../ui/components/SnackbarHost';
import { loadJournalReport, type JournalReportEntry } from './journalsReportApi';

// Padanan JournalReportViewModel.kt: satu hook untuk General, Adjusting, dan Reversing;
// hanya endpoint yang berbeda. Dimuat ulang setiap layar fokus (onResume).
export function useJournalReport(call: () => Promise<Response>) {
  const [entries, setEntries] = useState<JournalReportEntry[]>([]);
  const [selectedPeriodName, setSelectedPeriodName] = useState<string | null>(null);
  const { showSnackbar } = useSnackbar();
  const flight = useRef(new SingleFlight()).current;
  const callRef = useRef(call);
  callRef.current = call;

  const load = useCallback(() => {
    flight.launch(async (signal) => {
      const result = await loadJournalReport(callRef.current);
      if (result === null || signal.aborted) return;
      if (!result.ok) {
        setEntries([]);
        showSnackbar(result.message);
        return;
      }
      setEntries(result.body.entries ?? []);
      setSelectedPeriodName(result.body.selectedPeriodName);
    });
  }, [flight, showSnackbar]);

  useFocusEffect(load);
  return { entries, selectedPeriodName };
}
