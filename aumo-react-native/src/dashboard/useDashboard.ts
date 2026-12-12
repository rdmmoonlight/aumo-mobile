import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { AppLogger } from '../crashlog/appLogger';
import { safeBody } from '../network/safeBody';
import { SingleFlight } from '../network/singleFlight';
import { dashboardApi, type DashboardSummary } from './dashboardApi';

// Padanan DashboardViewModel.kt + onResume. Data dimuat ulang setiap layar kembali
// fokus: periode aktif bisa berubah dari halaman Periode tanpa layar ini dibuat ulang.
export function useDashboard(): DashboardSummary | null {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const flight = useRef(new SingleFlight()).current;

  const load = useCallback(() => {
    flight.launch(async (signal) => {
      let next: DashboardSummary | null;
      try {
        next = await safeBody<DashboardSummary>(await dashboardApi.getSummary());
      } catch (error) {
        AppLogger.error('useDashboard', 'Error tertangkap', error);
        // Sesi berakhir ditangani sessionExpiredHandler; galat lain menampilkan keadaan kosong.
        next = null;
      }
      if (!signal.aborted) setSummary(next);
    });
  }, [flight]);

  useFocusEffect(load);
  return summary;
}
