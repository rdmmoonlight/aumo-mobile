import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { SingleFlight } from '../network/singleFlight';
import { useSnackbar } from '../ui/components/SnackbarHost';
import { journalsReportApi, loadJournalReport, type JournalReportEntry } from '../reports/journals/journalsReportApi';

// Padanan CorrectingEntryPickerViewModel.kt: daftar entri (General + Adjusting, periode
// terpilih) yang dapat dikoreksi. Memakai endpoint laporan jurnal yang sudah ada.
// Dimuat ulang setiap layar fokus agar entri koreksi yang baru disimpan langsung muncul.
export function useCorrectingEntryPicker() {
  const [entries, setEntries] = useState<JournalReportEntry[]>([]);
  const [selectedPeriodName, setSelectedPeriodName] = useState<string | null>(null);
  const [isPeriodClosed, setIsPeriodClosed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { showSnackbar } = useSnackbar();
  const flight = useRef(new SingleFlight()).current;

  const load = useCallback(() => {
    flight.launch(async (signal) => {
      setIsLoading(true);
      try {
        const [general, adjusting] = await Promise.all([
          loadJournalReport(journalsReportApi.getGeneral),
          loadJournalReport(journalsReportApi.getAdjusting),
        ]);
        // null berarti sesi berakhir; sudah ditangani sessionExpiredHandler.
        if (signal.aborted || general === null || adjusting === null) return;
        const okGeneral = general.ok ? general.body : null;
        const okAdjusting = adjusting.ok ? adjusting.body : null;
        if (okGeneral === null && okAdjusting === null) {
          setEntries([]);
          showSnackbar('Gagal memuat daftar jurnal.');
          return;
        }
        const merged = [...(okGeneral?.entries ?? []), ...(okAdjusting?.entries ?? [])];
        merged.sort((a, b) => (a.entryDate === b.entryDate ? b.id - a.id : a.entryDate < b.entryDate ? 1 : -1));
        const reference = okGeneral ?? okAdjusting;
        setEntries(merged);
        setSelectedPeriodName(reference?.selectedPeriodName ?? null);
        setIsPeriodClosed(reference?.isPeriodClosed ?? false);
        if (okGeneral === null || okAdjusting === null) showSnackbar('Sebagian jurnal gagal dimuat.');
      } finally {
        setIsLoading(false);
      }
    }, true);
  }, [flight, showSnackbar]);

  useFocusEffect(load);
  return { entries, selectedPeriodName, isPeriodClosed, isLoading };
}
