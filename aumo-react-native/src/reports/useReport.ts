import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { AppLogger } from '../crashlog/appLogger';
import { safeBody } from '../network/safeBody';
import { SingleFlight } from '../network/singleFlight';

// Pemuat laporan baca-saja yang dipakai semua layar laporan: memuat saat layar fokus
// (padanan onResume), satu request pada satu waktu, dan hasil null bila gagal.
// Padanan ViewModel laporan di Kotlin (try safeBody, catch menjadi null).
// Sesi berakhir ditangani sessionExpiredHandler; galat lain menampilkan keadaan kosong.
export function useReport<T>(fetcher: () => Promise<Response>): T | null {
  const [report, setReport] = useState<T | null>(null);
  const flight = useRef(new SingleFlight()).current;
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(() => {
    flight.launch(async (signal) => {
      let next: T | null;
      try {
        next = await safeBody<T>(await fetcherRef.current());
      } catch (error) {
        AppLogger.error('useReport', 'Error tertangkap', error);
        next = null;
      }
      if (!signal.aborted) setReport(next);
    });
  }, [flight]);

  useFocusEffect(load);
  return report;
}
