# Panduan Membuat Aumo React Native — 25 Langkah dan Finishing

Dokumen ini adalah urutan kerja untuk membangun versi React Native dari
Aumo Mobile. Folder kerja: `aumo-react-native/` (terpisah dari kode Kotlin).

## Rujukan

| Rujukan | Isi yang dipakai |
|---|---|
| Proyek Kotlin (`app/`) | Struktur modul, tema, jaringan, sesi, alur layar |
| [`TYPOGRAPHY-SCALE.md`](TYPOGRAPHY-SCALE.md) | Ukuran font 11–32 |
| [`SPACING-SCALE.md`](SPACING-SCALE.md) | Padding, spacing, tinggi komponen, ikon |

## Aturan Dasar

- Aplikasi hanya **konsumen REST API**. Tidak ada endpoint atau skema baru di repo ini.
- Hanya Android. Tidak ada target iOS.
- Tema tunggal: dark, matte. Tidak mengikuti tema sistem.
- Setiap nilai ukuran dan warna diambil dari token, bukan angka bebas.

---

## Fase A — Persiapan Proyek (Langkah 1–5)

**1. Siapkan prasyarat.**
Node 26, JDK 17, dan Git. minSdk 28 / Android 9 — dikunci. compileSdk/targetSdk 34 Android Studio tidak wajib karena build dijalankan GitHub Actions. Samakan versi Node di mesin lokal dan di workflow. Lihat workflow kotlin untuk pemversian, dengan tambahan prefic .RN dibelakang sendiri.

**2. Buat folder terpisah.**
Seluruh kode React Native berada di `aumo-react-native/`. File Kotlin
(`app/`, `gradle/`) tidak disentuh.

**3. Inisialisasi `package.json`.**
Gunakan Expo SDK 52, React 18.3.1, dan React Native 0.76. Pasang
dependensi dengan `pnpm install`.

**4. Atur `app.json` dan package ID.**
Gunakan `com.aumo.reactnative`. Jangan memakai `com.bnrc.aumomobile`,
karena ID itu milik app Kotlin dan akan bentrok saat dipasang berdampingan.

**5. Buat entry point.**
`index.js` memanggil `registerRootComponent(App)`. `App.tsx` menjadi akar
yang membungkus tema, navigasi, dan host snackbar.

## Fase B — Fondasi Desain (Langkah 6–12)

**6. Susun struktur `src/` meniru paket Kotlin.**

```
src/
  auth/  periods/  journal/  correctingentry/  reports/
  settings/  splash/  home/  dashboard/  crashlog/  update/
  network/  data/
  ui/components/  ui/icons/  ui/theme/
```

Satu folder fitur berisi `Screen.tsx`, `useXxx.ts` (pengganti ViewModel),
dan `api.ts`.

**7. Salin palet warna (`ui/theme/colors.ts`).**
Nilai sama persis dengan `AumoColors` di `Theme.kt`.

```ts
export const AumoColors = {
  primary: '#523363',
  background: '#0A0A0A',
  surface: '#141014',
  surfaceElevated: '#1E121F',
  good: '#4FA36A',
  bad: '#D7192F',
  textPrimary: '#FFFFFF',
  textSecondary: '#D8D8D8',
  textMuted: '#9C8FA6',
  border: '#4A2E59',
} as const;
```

**8. Terapkan skala tipografi (`ui/theme/typography.ts`).**
Mengikuti `TYPOGRAPHY-SCALE.md`. Gaya yang tidak disebut di dokumen itu
memakai ukuran bawaan Material 3.

| Peran | Gaya | Ukuran |
|---|---|---|
| Display | `displayLarge` | 32 |
| H1 | `headlineLarge` | 28 |
| H2 | `headlineMedium` | 24 |
| H3 | `headlineSmall` | 20 |
| H4 | `titleLarge` | 18 |
| Body utama | `titleMedium` | 16 |
| UI / navigasi | `bodyLarge` | 16 |
| Secondary | `bodyMedium` | 14 |
| Caption | `bodySmall` | 13 |
| Label kecil | `labelMedium` | 12 |
| Label terkecil | `labelSmall` | 11 |

**9. Terapkan skala density (`ui/theme/dimens.ts`).**
Mengikuti `SPACING-SCALE.md`. Rentang dipecah menjadi dua konstanta.

```ts
export const AumoDimens = {
  screenPadding: 16,
  cardPadding: 16,
  spacingSmall: 8,
  spacingLarge: 16,
  buttonHeight: 48,
  inputHeightMin: 48,
  inputHeightMax: 56,
  iconStandard: 24,
  iconSmall: 20,
  topAppBarHeight: 56,
  bottomNavHeightMin: 64,
  bottomNavHeightMax: 80,
} as const;
```

Aturan pembulatan spacing: **di bawah 12 menjadi 8, mulai 12 menjadi 16**.

**10. Pasang font Aptos.**
Salin `aptos_regular.ttf` dan `aptos_bold.ttf` dari `app/src/main/res/font/`
ke `aumo-react-native/assets/fonts/`. Muat dengan `expo-font`. Daftarkan
dua nama keluarga: `Aptos` dan `Aptos-Bold`, karena React Native tidak
memetakan `fontWeight` ke berkas font kustom.

**11. Pasang ikon Tabler.**
Salin `tabler_icons.ttf`, muat dengan `expo-font`, lalu pindahkan peta
glyph dari `TablerIcons.kt` ke `ui/icons/TablerIcons.ts`. Buat komponen
`<TablerIcon name size />` dengan ukuran bawaan `iconStandard` (24).

**12. Bangun `ThemeProvider`.**
Satu tema dark. Sediakan hook `useTheme()` yang mengembalikan warna,
tipografi, dan dimens. Sesuaikan `backgroundColor` window di `app.json`
dengan `AumoColors.background` agar tidak ada kedip putih saat start.

## Fase C — Komponen Bersama (Langkah 13)

**13. Buat komponen di `ui/components/`.**
Padanan komponen Kotlin:

| Kotlin | React Native |
|---|---|
| `SnackbarMessageHost` | `SnackbarHost` + `useSnackbar()` |
| `ConfirmDialog` | `ConfirmDialog` (berbasis `Modal`) |
| `AumoDatePickerDialog` | `DatePickerDialog` |

Tombol utama memakai tinggi minimum 48. Tombol di dalam dialog
dikecualikan dari aturan 48, sesuai keputusan di `SPACING-SCALE.md`.

## Fase D — Jaringan dan Sesi (Langkah 14–17)

**14. Buat `network/apiClient.ts`.**
Base URL `https://aumo.onrender.com`. Setiap request menyertakan
header `Authorization: Bearer <token>`. Gunakan `fetch` bawaan dan
bungkus dengan penanganan galat seragam (padanan `SafeBody.kt`).

**15. Simpan sesi terenkripsi (`network/sessionStore.ts`).**
Gunakan `expo-secure-store` sebagai pengganti `EncryptedSharedPreferences`.
`sessionManager.ts` menyimpan sesi in-memory, `sessionStore.ts` menyimpan
token untuk fitur "ingat saya".

**16. Tambahkan login biometrik.**
Gunakan `expo-local-authentication` sebagai pengganti `BiometricPrompt`.
Biometrik hanya membuka token yang sudah tersimpan.

**17. Tangani sesi kedaluwarsa.**
Respons 401 memicu `sessionExpiredHandler`: hapus sesi, arahkan ke Login.
Terapkan *single flight* (padanan `SingleFlight.kt`) agar request paralel
tidak memicu logout berulang. Tambahkan heartbeat koneksi
(`data/dbConnectionManager.ts`) karena server Render free-tier bisa tidur.
Heartbeat hidup seumur proses aplikasi, bukan satu layar.

## Fase E — Navigasi dan Layar (Langkah 18–23)

**18. Pasang navigasi.**
Gunakan `@react-navigation/native` dengan native stack. Tiap Activity
Kotlin menjadi satu route. Tidak memakai tab bawah selama aplikasi
Kotlin belum memakainya.

**19. Buat layar Splash.**
Titik pemulihan sesi tersimpan: sesi ada lalu ke Home, sesi tidak ada
lalu ke Login.

**20. Buat layar Login.**
Form email dan kata sandi, opsi "ingat saya", tombol biometrik. Tombol
Login bertinggi 48. Padding layar 16.

**21. Buat layar Home dan Dashboard.**
Menu utama menuju Jurnal, Periode, Chart of Accounts, Laporan, dan
Pengaturan.

**22. Buat modul Laporan.**
Kerjakan per jenis, mulai dari yang paling sederhana:

1. Jurnal Umum dan Jurnal Penyesuaian (satu layar bersama, bukan dua salinan)
2. Buku Besar (permanent dan temporary)
3. Neraca Saldo (unadjusted, adjusted, post-closing)
4. Kertas Kerja
5. Laporan keuangan: Posisi Keuangan, Laba Rugi, Perubahan Modal, Arus Kas, Jurnal Penutup

**23. Buat Journal Entry dan Correcting Entry.**
Entri asli tidak boleh diubah. Koreksi memanggil
`POST /journal-entry/{id}/correcting-entry`. Nomor transaksi baru
berawalan `CE` dengan catatan "To correct entry of {tanggal entri asli}".

## Fase F — Pendukung dan Rilis (Langkah 24–25)

**24. Tambahkan crash log dan pembaruan otomatis.**
Crash log: tangkap galat global dengan `ErrorUtils.setGlobalHandler`,
simpan ke penyimpanan lokal, tampilkan di layar Crash Log.
Pembaruan: padanan `AppUpdateService`, cek GitHub Releases lalu tawarkan
unduh APK baru.

**25. Bangun APK lewat GitHub Actions.**
Workflow: `.github/workflows/build-react-native-apk.yml`.

| Tahap | Perintah |
|---|---|
| Setup | Node 26 (`.nvmrc`), pnpm, JDK 17, Gradle |
| Versi | CalVer `yy.M.N.RN`, dilanjutkan dari rilis terakhir bertag `*.RN` |
| Dependensi | `pnpm install --frozen-lockfile` |
| Proyek native | `pnpm exec expo prebuild --platform android --no-install` |
| Build | `./gradlew assembleRelease --no-daemon` |
| Tanda tangan | hanya build manual: `zipalign` + `apksigner` dengan keystore dari secret repo |
| Hasil | artifact `aumo-react-native-apk`; build manual juga menerbitkan rilis `vYY.M.N.RN` |

Dua mode:

- Push ke `aumo-react-native/**`: build uji. APK bertanda tangan debug bawaan
  template Expo, hanya diunggah sebagai artifact.
- Manual (`workflow_dispatch`): build resmi. APK ditandatangani ulang dengan
  secret `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS`, dan
  `ANDROID_KEYSTORE_PASSWORD` (sama seperti `android-build.yml`), lalu
  diterbitkan sebagai rilis GitHub dengan `make_latest: false` agar tidak
  menjadi "latest" bagi app Kotlin.

## Fase G — Finishing (Langkah 26 dan seterusnya)

Dikerjakan setelah langkah 1–25 selesai. Bagian ini menampung temuan yang
muncul selama pengerjaan dan tidak dikerjakan di tempatnya. Tambahkan
temuan baru di bagian bawah dengan nomor berlanjut. Ubah status menjadi
`☑` setelah selesai dan diverifikasi.

Format setiap butir: **Temuan** (asal langkah), lalu **Tindakan**.

| No | Temuan (asal) | Tindakan | Status |
|---|---|---|---|
| 26 | Base URL beda: panduan `aumonext-api.onrender.com`, `ApiClient.kt` memakai `aumo.onrender.com` (14) | Pastikan URL yang aktif, lalu ubah konstanta `BASE_URL` di `network/apiClient.ts` bila perlu | ☐ |
| 27 | Dialog tanggal memakai komponen bawaan Android yang mengikuti tema sistem; hanya tombol OK/Cancel yang diwarnai (13) | Uji di perangkat saat tema sistem terang dan gelap. Bila tampil terang, paksa tema gelap pada aplikasi | ☐ |
| 28 | Warna Snackbar memakai `surfaceElevated` dan `border`, sedangkan Kotlin memakai warna bawaan Material 3 (13) | Bandingkan secara visual dengan app Kotlin, lalu tetapkan satu keputusan dan catat di `SPACING-SCALE.md` | ☐ |
| 29 | `displayLarge` berukuran 32 tetapi `lineHeight` 64, warisan bawaan Material 3 (8) | Rapatkan ke 40 bila terlihat longgar, dan samakan dengan keputusan di app Kotlin | ☐ |
| 30 | `tabler_icons.ttf` berukuran sekitar 2,8 MB, padahal hanya 18 glyph dipakai (11) | Buat subset font berisi glyph yang dipakai, lalu bandingkan ukuran APK | ☐ |
| 31 | Komponen tombol utama belum ada; aturan tinggi minimum 48 hanya berupa token `buttonHeight` (13) | Audit semua tombol di layar. Bila berulang, buat komponen `Button` bersama | ☐ |
| 32 | Pencatatan HTTP (method, path, status untuk 4xx/5xx) belum ada di `apiClient` (14) | Tambahkan setelah modul crash log selesai (langkah 24), tanpa query, body, atau token | ☑ |
| 33 | Font Aptos dan ikon Tabler belum diuji di perangkat; bila font gagal dimuat, aplikasi memakai font sistem (10, 11, 12) | Uji di perangkat: font tampil, ikon tampil, tidak ada kedip putih saat start | ☐ |
| 34 | Biometrik hanya menjadi gerbang ke sesi tersimpan, belum mengikat token secara kriptografis (15, 16) | Catat sebagai utang teknis yang sama dengan app Kotlin. Evaluasi setelah rilis pertama | ☐ |
| 35 | Semua kode sejauh ini hanya lolos `tsc --noEmit`; belum ada build atau uji di perangkat | Jalankan seluruh alur di perangkat nyata: login, sesi 401, snackbar, dialog, rotasi, tombol kembali | ☐ |
| 36 | `expo-local-authentication` tidak punya subtitle prompt; Kotlin memakai subtitle "Gunakan sidik jari atau wajah Anda" (16) | Terima judul saja, atau bila perlu buat prompt kustom. Uji tombol "Gunakan Password" di perangkat | ☐ |
| 37 | Timer JavaScript berhenti saat app di latar belakang, sehingga heartbeat tidak berjalan di sana (17) | Uji di perangkat. Bila server sempat tidur, ping ulang saat `AppState` kembali `active` | ☐ |
| 38 | `markConnected` dan `setDisconnected` belum terhubung ke `apiClient`; pengguna hanya melihat status dari ping saat Home dibuka dan heartbeat (17, 21) | Panggil `markConnected` saat request sukses dan `setDisconnected` saat `ApiError` jaringan, bila Kotlin juga melakukannya | ☐ |
| 39 | Enam tujuan menu Home (Journal Entry, General Journal, Periode, Chart of Accounts, Reports, Pengaturan) masih `PlaceholderScreen`; route lain belum terdaftar di `AppNavigator` (18, 21) | Ganti tiap entri `PENDING_SCREENS` saat layarnya dibuat, lalu hapus `PlaceholderScreen` | ☐ |
| 40 | Parameter `sessionExpired` pada route `Login` belum ditampilkan; pesan sesi berakhir belum muncul (17, 18) | Tampilkan `SESSION_EXPIRED_MESSAGE` lewat snackbar di layar Login (langkah 20) | ☑ |
| 41 | Splash belum memanggil pengecekan pembaruan, sedangkan `SplashActivity.kt` memanggil `AppUpdateService` (19) | Tambahkan pemanggilan senyap di `useSplash.ts` setelah modul `update/` selesai (langkah 24) | ☑ |
| 42 | Latar window gelap, Splash putih: kemungkinan ada kedip gelap ke putih saat start (12, 19) | Uji di perangkat. Bila terlihat, atur splash native Expo berlatar putih | ☐ |
| 43 | Versi `@react-navigation` 7, `react-native-screens` 4.4.0, dan `react-native-safe-area-context` 4.12.0 belum dicek terhadap Expo SDK 52 (18) | Jalankan `npx expo install --check` dan samakan versinya | ☐ |
| 44 | Galat login belum dicatat ke `AppLogger`, sedangkan `LoginViewModel.kt` mencatatnya; modul `crashlog/` belum ada (20) | Tambahkan pencatatan di `useLogin.ts` setelah `AppLogger` selesai (langkah 24) | ☑ |
| 45 | Judul prompt biometrik di Kotlin tidak seragam: Splash "AumoFinance", Login "Aumo Finance"; versi RN mengikuti keduanya apa adanya (19, 20) | Samakan keduanya di Kotlin dan RN bila diinginkan | ☐ |
| 46 | Layar Login belum diuji di perangkat: keyboard menutup tombol, tanda centang buatan sendiri, alur biometrik dan pembatalan (20) | Uji di perangkat; bila keyboard menutup form, tambahkan `KeyboardAvoidingView` | ☐ |
| 47 | `expo-linear-gradient` ditambahkan untuk kartu Dashboard dan Reports di Home; modul native baru (21) | Pastikan CI membangun APK dengan modul ini, dan jalankan `npx expo install --check` | ☐ |
| 48 | Dashboard menampilkan "Belum ada periode dipilih" juga saat request gagal, sama seperti Kotlin, sehingga galat jaringan tidak terbedakan dari periode kosong (21) | Pisahkan keadaan galat (pesan dan tombol coba lagi) dari keadaan tanpa periode | ☐ |
| 49 | Home memakai `Aptos-Bold` untuk semua bobot tebal (Kotlin: SemiBold, ExtraBold, Black); font hanya punya Regular dan Bold (10, 21) | Terima, atau tambahkan berkas font bobot lain | ☐ |
| 50 | Home dan Dashboard belum diuji di perangkat: tata letak flex di layar kecil, gradasi kartu, kedip titik status, keyboard tidak relevan (21) | Uji di perangkat kecil dan besar; samakan dengan tampilan Kotlin | ☐ |
| 51 | Menu Home Periode, Chart of Accounts, dan Pengaturan masih `PlaceholderScreen`, dan panduan 1–25 tidak punya langkah untuk membuatnya; Logout juga belum ada (21, 22) | Tambahkan langkah baru untuk layar Periode, Chart of Accounts, Pengaturan, dan Logout | ☐ |
| 52 | Daftar akun form jurnal memakai `journal/accountsApi.ts` (`GET /api/v1/chart-of-accounts`) karena modul `coa/` belum ada (23) | Pindahkan tipe `Account` dan pemanggilannya ke `coa/` saat modul Chart of Accounts dibuat | ☐ |
| 53 | Endpoint Jurnal Pembalik `/api/v1/reports/journals/reversing` masih placeholder di Kotlin, belum dipastikan ada di backend (22) | Pastikan endpoint ada. Bila tidak ada, sembunyikan menu Reversing Journal di Reports | ☐ |
| 54 | Dropdown Material (jenis jurnal, akun) diganti `OptionPickerModal`; daftar akun panjang belum punya pencarian (23) | Uji dengan banyak akun. Bila sulit dipakai, tambahkan kolom cari | ☐ |
| 55 | Ikon menu Reports memakai Tabler (`scale`, `buildingBank`, `layoutColumns`, dan lain-lain), bukan ikon Material Kotlin (22) | Bandingkan dengan app Kotlin di perangkat dan ganti glyph yang kurang sesuai | ☐ |
| 56 | Kolom Debit dan Kredit Neraca Saldo diberi lebar tetap 110 dan rata kanan; Kotlin tanpa lebar tetap sehingga kolom bisa tidak sejajar (22) | Tetapkan satu keputusan. Bila lebar tetap dipakai, samakan di Kotlin | ☐ |
| 57 | Layar laporan kosong tanpa pesan saat request gagal (hasil `null`), sama seperti Kotlin; galat jaringan tidak terbedakan dari data kosong (22) | Tambahkan keadaan galat dengan pesan dan tombol coba lagi, bersama butir 48 | ☐ |
| 58 | Hook laporan dan form jurnal belum mencatat galat ke `AppLogger`, sedangkan ViewModel Kotlin mencatatnya (22, 23) | Tambahkan pencatatan setelah modul crash log selesai (langkah 24), bersama butir 44 | ☑ |
| 59 | `AumoButton` baru dibuat (tinggi minimum 48) dan hanya dipakai di form jurnal; Login dan Home belum memakainya (23) | Audit tombol di Login dan Home, ganti dengan `AumoButton` bila sesuai, lalu tutup butir 31 | ☐ |
| 60 | Mode ubah entri (`entryId`) sudah didukung `useJournalEntry`, tetapi tidak ada layar yang membukanya; Kotlin juga tidak memanggilnya dari layar mana pun (23) | Tentukan apakah mode ubah dipakai. Bila tidak, hapus cabangnya | ☐ |
| 61 | Form Journal Entry dan laporan belum diuji di perangkat: keyboard menutup tombol Save, kursor pada pemisah ribuan, tanggal, submit ganda, kembali otomatis 1,2 detik, scroll bersarang Kertas Kerja, tampilan SectionList (22, 23) | Uji di perangkat kecil dan besar; bila keyboard menutup form, tambahkan `KeyboardAvoidingView` | ☐ |
| 62 | Correcting Entry belum diuji terhadap backend: pembalikan debit dan kredit, nomor `CE`, catatan "To correct entry of {tanggal}", penolakan periode ditutup (23) | Jalankan satu koreksi nyata. Pastikan entri asli tidak berubah dan entri baru muncul di daftar | ☐ |
| 63 | Route `CrashLog` sudah terdaftar tetapi belum ada tombol untuk membukanya; sakelar Auto-Update (`appUpdateService.isAutoUpdateEnabled` dan `setAutoUpdateEnabled`) belum punya layar (24) | Hubungkan keduanya ke layar Pengaturan saat dibuat (butir 51) | ☐ |
| 64 | Rilis RN dan Kotlin berbagi satu daftar rilis. `AppUpdateService.kt` memakai `releases/latest` dan `android-build.yml` memakai `gh release view`; bila rilis RN menjadi "latest", app Kotlin ditawari APK RN dan penghitung versi Kotlin kacau (24, 25) | Workflow RN sudah menerbitkan rilis dengan `make_latest: false`; kode Kotlin tidak diubah. Setelah rilis RN pertama terbit, pastikan `releases/latest` masih menunjuk rilis Kotlin dan penghitung versi Kotlin tidak berubah | ☐ |
| 65 | Workflow RN baru mengunggah artifact dan belum menerbitkan rilis `vYY.M.N.RN` beserta berkas `.apk`; cek update tidak menemukan apa pun sebelum itu (24, 25) | Sudah ada di workflow (langkah 25). Jalankan build manual sekali, lalu pastikan rilis `.RN` dan berkas `.apk` muncul dan cek update menemukannya | ☐ |
| 66 | Unduh APK tanpa notifikasi dan progres (Kotlin memakai `DownloadManager`); izin `REQUEST_INSTALL_PACKAGES` ada di `app.json`; versi terpasang dibaca dari `nativeApplicationVersion` (build lokal `1.0.0` tidak pernah dianggap terbaru) (24) | Uji di perangkat: dialog tawaran, unduhan, layar izin "aplikasi tidak dikenal", pemasangan, dan pembaruan atas versi lama dengan tanda tangan sama | ☐ |
| 67 | Hanya galat JavaScript lewat `ErrorUtils` yang dicatat; promise rejection tak tertangani dan crash native belum tercatat, dan log crash ditulis asinkron (tunggu maksimal 1,5 detik) sehingga bisa gagal tertulis bila proses cepat mati (24) | Uji dengan melempar galat di build release. Bila perlu, tambahkan pelacak promise rejection | ☐ |
| 68 | `pnpm-lock.yaml` dibuat ulang (pnpm 9) setelah menambah `expo-application`, `expo-clipboard`, `expo-file-system`, `expo-intent-launcher`; perubahannya besar (24) | Pastikan `pnpm install --frozen-lockfile` lolos di CI, dan jalankan `npx expo install --check` bersama butir 43 dan 47 | ☐ |

---

## Daftar Periksa Akhir

| Item | Status |
|---|---|
| Warna sama dengan `AumoColors` | ☐ |
| Ukuran font sesuai `TYPOGRAPHY-SCALE.md` | ☐ |
| Padding, spacing, tinggi tombol sesuai `SPACING-SCALE.md` | ☐ |
| Tidak ada endpoint atau skema baru | ☐ |
| Package ID berbeda dari app Kotlin | ☐ |
| APK berhasil dibangun di Actions | ☑ (halaman landing) |
| Seluruh butir Fase G berstatus ☑ | ☐ |
