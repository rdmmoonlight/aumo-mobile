import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../ui/theme/ThemeProvider';
import { useReport } from '../useReport';
import { financialsApi, type FinancialPositionLine, type FinancialPositionReport } from './financialsApi';
import { FinancialReportScaffold, ReportDivider, ReportRow, ReportSectionTitle } from './ReportComponents';

const rows = (lines: FinancialPositionLine[] | undefined) =>
  (lines ?? []).map((line, index) => (
    <ReportRow key={`${line.referenceNumber}-${index}`} label={line.accountName} amount={line.amount} indent />
  ));

// Laporan Posisi Keuangan: Aset = Liabilitas + Ekuitas (padanan FinancialPositionScreen.kt).
// Baris Retained Earnings sudah termasuk di akhir daftar ekuitas dari backend.
export function FinancialPositionScreen() {
  const { colors, typography, dimens } = useTheme();
  const report = useReport<FinancialPositionReport>(() => financialsApi.getFinancialPosition());
  return (
    <FinancialReportScaffold periodName={report?.selectedPeriodName}>
      {report && (
        <>
          <ReportSectionTitle text="Aset" />
          {rows(report.assetAccounts)}
          <ReportRow label="Total Aset" amount={report.totalAssets} bold />

          <ReportSectionTitle text="Liabilitas" />
          {rows(report.liabilityAccounts)}
          <ReportRow label="Total Liabilitas" amount={report.totalLiabilities} bold />

          <ReportSectionTitle text="Ekuitas" />
          {rows(report.equityAccounts)}
          <ReportRow label="Total Ekuitas" amount={report.totalEquity} bold />

          <ReportDivider />
          <ReportRow label="Total Liabilitas + Ekuitas" amount={report.totalLiabilitiesAndEquity} bold />
          <Text
            style={[typography.labelMedium, { color: report.isBalanced ? colors.good : colors.bad, marginTop: dimens.spacingLarge }]}
          >
            {report.isBalanced ? 'Neraca Balance' : 'Neraca TIDAK Balance'}
          </Text>
        </>
      )}
    </FinancialReportScaffold>
  );
}
