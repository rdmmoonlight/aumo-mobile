import React from 'react';
import { useReport } from '../useReport';
import { financialsApi, type AccountAmount, type IncomeStatementReport } from './financialsApi';
import { FinancialReportScaffold, ReportDivider, ReportRow, ReportSectionTitle } from './ReportComponents';

const rows = (accounts: AccountAmount[] | undefined) =>
  (accounts ?? []).map((account) => (
    <ReportRow key={account.referenceNumber} label={account.accountName} amount={account.amount} indent />
  ));

// Laporan Laba Rugi (padanan IncomeStatementScreen.kt). Bagian "Lain-lain" hanya tampil
// bila berisi data. Laba Operasional ditampilkan terpisah dari Laba Bersih.
export function IncomeStatementScreen() {
  const report = useReport<IncomeStatementReport>(financialsApi.getIncomeStatement);
  return (
    <FinancialReportScaffold periodName={report?.selectedPeriodName}>
      {report && (
        <>
          <ReportSectionTitle text="Pendapatan" />
          {rows(report.revenueAccounts)}
          <ReportRow label="Total Pendapatan" amount={report.totalRevenue} bold />

          <ReportSectionTitle text="Beban" />
          {rows(report.expenseAccounts)}
          <ReportRow label="Total Beban" amount={report.totalExpenses} bold />

          <ReportDivider />
          <ReportRow label="Laba Operasional" amount={report.operatingIncome} bold />

          {(report.otherIncomeAccounts ?? []).length > 0 && (
            <>
              <ReportSectionTitle text="Pendapatan Lain-lain" />
              {rows(report.otherIncomeAccounts)}
              <ReportRow label="Total Pendapatan Lain-lain" amount={report.totalOtherIncome} bold />
            </>
          )}
          {(report.otherExpenseAccounts ?? []).length > 0 && (
            <>
              <ReportSectionTitle text="Beban Lain-lain" />
              {rows(report.otherExpenseAccounts)}
              <ReportRow label="Total Beban Lain-lain" amount={report.totalOtherExpenses} bold />
            </>
          )}

          <ReportDivider />
          <ReportRow label="Laba Bersih" amount={report.netIncome} bold />
        </>
      )}
    </FinancialReportScaffold>
  );
}
