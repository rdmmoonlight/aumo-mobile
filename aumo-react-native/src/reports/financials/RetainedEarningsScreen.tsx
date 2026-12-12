import React from 'react';
import { useReport } from '../useReport';
import { financialsApi, type RetainedEarningsReport } from './financialsApi';
import { FinancialReportScaffold, ReportDivider, ReportRow } from './ReportComponents';

// Laporan Perubahan Modal (padanan RetainedEarningsScreen.kt).
export function RetainedEarningsScreen() {
  const report = useReport<RetainedEarningsReport>(financialsApi.getRetainedEarnings);
  return (
    <FinancialReportScaffold periodName={report?.selectedPeriodName}>
      {report && (
        <>
          <ReportRow label="Saldo Awal Laba Ditahan" amount={report.beginningRetainedEarnings} />
          <ReportRow label="Laba Bersih Periode Ini" amount={report.netIncome} />
          <ReportRow label="Prive / Dividen" amount={-report.dividendsOrDraws} />
          <ReportDivider />
          <ReportRow label="Saldo Akhir Laba Ditahan" amount={report.endingRetainedEarnings} bold />
        </>
      )}
    </FinancialReportScaffold>
  );
}
