import { useEffect } from 'react';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  initial: Date;
  onDismiss: () => void;
  onConfirm: (date: Date) => void;
};

// Padanan AumoDatePickerDialog (Kotlin). Dibuka saat komponen dirender dan ditutup
// saat dilepas, sehingga layar memasangnya bersyarat. Memakai dialog tanggal
// bawaan Android, yang bekerja dengan Date zona lokal (tanpa konversi UTC).
export function DatePickerDialog({ initial, onDismiss, onConfirm }: Props) {
  const { colors } = useTheme();

  useEffect(() => {
    let active = true;
    DateTimePickerAndroid.open({
      mode: 'date',
      value: initial,
      positiveButton: { label: 'OK', textColor: colors.primary },
      negativeButton: { label: 'Cancel', textColor: colors.textMuted },
      onChange: (event, date) => {
        if (!active) return;
        active = false;
        if (event.type === 'set' && date) onConfirm(date);
        else onDismiss();
      },
    });
    return () => {
      active = false;
      DateTimePickerAndroid.dismiss('date');
    };
    // Dialog dibuka sekali per pemasangan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
