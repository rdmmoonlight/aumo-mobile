import React from 'react';
import { useReport } from '../useReport';
import { financialsApi, type CashFlowLine, type CashFlowReport } from './financialsApi';
import { FinancialReportScaffold, ReportDivider, ReportRow, ReportSectionTitle } from './ReportComponents';

const rows = (lines: CashFlowLine[] | undefined) =>
  (lines ?? []).map((line, index) => <ReportRow key={`${line.description}-${index}`} label={line.description} amount={line.amount} indent />);

// Laporan Arus Kas (padanan CashFlowScreen.kt).
export function CashFlowScreen() {
  const report = useReport<CashFlowReport>(financialsApi.getCashFlow);
  return (
    <FinancialReportScaffold periodName={report?.selectedPeriodName}>
      {report && (
        <>
          <ReportSectionTitle text="Aktivitas Operasi" />
          {rows(report.operatingActivities)}
          <ReportRow label="Kas Bersih dari Operasi" amount={report.netCashFromOperating} bold />

          <ReportSectionTitle text="Aktivitas Investasi" />
          {rows(report.investingActivities)}
          <ReportRow label="Kas Bersih dari Investasi" amount={report.netCashFromInvesting} bold />

          <ReportSectionTitle text="Aktivitas Pendanaan" />
          {rows(report.financingActivities)}
          <ReportRow label="Kas Bersih dari Pendanaan" amount={report.netCashFromFinancing} bold />

          <ReportDivider />
          <ReportRow label="Perubahan Kas Bersih" amount={report.netChangeInCash} bold />
          <ReportRow label="Saldo Kas Awal" amount={report.beginningCash} />
          <ReportRow label="Saldo Kas Akhir" amount={report.endingCash} bold />
        </>
      )}
    </FinancialReportScaffold>
  );
}
