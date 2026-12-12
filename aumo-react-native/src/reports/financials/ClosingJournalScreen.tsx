import React from 'react';
import { Text } from 'react-native';
import { CurrencyFormatter } from '../../core/currencyFormatter';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';
import { useReport } from '../useReport';
import { financialsApi, type ClosingJournalReport } from './financialsApi';
import { FinancialReportScaffold, ReportDivider, ReportInfoNote, ReportRow, ReportSectionTitle } from './ReportComponents';

// Jurnal Penutup, hanya baca (padanan ClosingJournalScreen.kt): dihitung backend dari
// Neraca Saldo dan tidak pernah tersimpan sebagai entri, jadi tanpa tombol tambah/ubah.
export function ClosingJournalScreen() {
  const { colors, typography, dimens } = useTheme();
  const report = useReport<ClosingJournalReport>(financialsApi.getClosingJournal);
  const data = report?.closingJournal;
  const notClosed = report?.hasPeriodSelected === true && report.isPeriodClosed === false;

  return (
    <FinancialReportScaffold periodName={report?.selectedPeriodName}>
      {notClosed ? (
        <ReportInfoNote
          text={
            'Periode ini belum ditutup (closed), sehingga Jurnal Penutup belum dibuat. ' +
            'Jurnal ini baru tersedia setelah periode ditutup melalui halaman Periods.'
          }
        />
      ) : (
        <>
          <Text
            style={[
              typography.bodyLarge,
              { fontFamily: AumoFontFamily.bold, color: colors.textPrimary, marginTop: dimens.spacingSmall },
            ]}
          >
            {`Laba Bersih (ditutup ke ${data?.retainedEarningsAccountName ?? 'Retained Earnings'}): ${CurrencyFormatter.format(data?.netIncome ?? 0)}`}
          </Text>
          {(data?.groups ?? []).map((group, groupIndex) => (
            <React.Fragment key={`${group.description}-${groupIndex}`}>
              <ReportSectionTitle text={group.description} />
              {group.lines.map((line, index) => (
                <ReportRow
                  key={`${line.referenceNumber}-${index}`}
                  label={`${line.referenceNumber} - ${line.accountName}`}
                  amount={line.debit > 0 ? line.debit : -line.credit}
                  indent
                />
              ))}
              <ReportRow label="Total" amount={group.totalDebit} bold />
              <ReportDivider />
            </React.Fragment>
          ))}
        </>
      )}
    </FinancialReportScaffold>
  );
}
