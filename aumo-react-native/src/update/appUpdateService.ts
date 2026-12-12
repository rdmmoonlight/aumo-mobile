import * as Application from 'expo-application';
import * as FileSystem from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import * as SecureStore from 'expo-secure-store';
import { AppLogger } from '../crashlog/appLogger';
import { updatePromptStore, type AvailableUpdate } from './updatePromptStore';

const TAG = 'AppUpdateService';
const GITHUB_USER = 'rdmmoonlight';
const GITHUB_REPO = 'aumo-mobile';
const AUTO_UPDATE_KEY = 'aumo_auto_update_enabled';
// Rilis app React Native bertag "vYY.M.N.RN"; rilis app Kotlin tidak berakhiran ".RN".
const RN_TAG_SUFFIX = '.rn';
const FLAG_GRANT_READ_URI_PERMISSION = 1;

type GithubAsset = { name?: string; browser_download_url?: string };
type GithubRelease = { tag_name?: string; draft?: boolean; prerelease?: boolean; assets?: GithubAsset[] };

// Cegah cek ganda dalam satu proses.
let isChecking = false;

// "v26.12.1.RN" menjadi "26.12.1".
function cleanVersion(raw: string): string {
  let version = raw.trim().replace(/^v/i, '');
  if (version.toLowerCase().endsWith(RN_TAG_SUFFIX)) version = version.slice(0, -RN_TAG_SUFFIX.length);
  return version;
}

// Bandingkan bagian angka; bagian bukan angka diabaikan, sama seperti Kotlin.
export function compareVersions(a: string, b: string): number {
  const parts = (value: string) =>
    value.split('.').map((part) => Number.parseInt(part, 10)).filter((n) => !Number.isNaN(n));
  const partsA = parts(a);
  const partsB = parts(b);
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const diff = (partsA[i] ?? 0) - (partsB[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export const appUpdateService = {
  // Sakelar Auto-Update (bawaan aktif). Layar Pengaturan memakai dua fungsi ini.
  async isAutoUpdateEnabled(): Promise<boolean> {
    try {
      return (await SecureStore.getItemAsync(AUTO_UPDATE_KEY)) !== 'false';
    } catch {
      return true;
    }
  },

  async setAutoUpdateEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(AUTO_UPDATE_KEY, String(enabled));
  },

  // Cek senyap dari Splash: bila ada versi RN lebih baru, tawarkan unduhan lewat dialog
  // (UpdatePromptHost). Galat hanya dicatat, tidak pernah ditampilkan ke pengguna.
  async checkForUpdateSilently(): Promise<void> {
    if (__DEV__) {
      AppLogger.info(TAG, 'Lewati cek update: build debug.');
      return;
    }
    if (!(await this.isAutoUpdateEnabled())) {
      AppLogger.info(TAG, 'Lewati cek update: sakelar Auto-Update dimatikan user.');
      return;
    }
    if (isChecking) return;
    isChecking = true;
    try {
      const update = await findLatestRnUpdate();
      if (update) updatePromptStore.offer(update);
    } catch (error) {
      AppLogger.error(TAG, 'Cek update gagal', error);
    } finally {
      isChecking = false;
    }
  },

  // Mengunduh APK ke cache lalu membuka pemasang paket. Bila izin "pasang aplikasi tidak
  // dikenal" belum diberikan, Android sendiri menampilkan layar pengaturannya.
  async downloadAndInstall(update: AvailableUpdate): Promise<void> {
    const target = `${FileSystem.cacheDirectory ?? ''}AumoReactNative_v${update.version}.apk`;
    await FileSystem.deleteAsync(target, { idempotent: true });
    const result = await FileSystem.downloadAsync(update.apkUrl, target);
    if (result.status !== 200) {
      await FileSystem.deleteAsync(target, { idempotent: true });
      throw new Error(`Unduhan gagal (${result.status}).`);
    }
    const contentUri = await FileSystem.getContentUriAsync(result.uri);
    await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
      data: contentUri,
      flags: FLAG_GRANT_READ_URI_PERMISSION,
      type: 'application/vnd.android.package-archive',
    });
  },
};

// Rilis RN terbaru yang lebih baru dari versi terpasang, atau null.
async function findLatestRnUpdate(): Promise<AvailableUpdate | null> {
  const response = await fetch(`https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/releases?per_page=30`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'AumoFinance-RN-AutoUpdater' },
  });
  if (!response.ok) {
    AppLogger.warn(TAG, `Cek update gagal: HTTP ${response.status}`);
    return null;
  }
  const releases = (await response.json()) as GithubRelease[];
  // "/releases/latest" tidak dipakai: rilis terbaru bisa milik app Kotlin.
  const latest = releases.find(
    (release) => !release.draft && !release.prerelease && (release.tag_name ?? '').toLowerCase().endsWith(RN_TAG_SUFFIX),
  );
  if (!latest?.tag_name) {
    AppLogger.info(TAG, 'Cek update: belum ada rilis React Native.');
    return null;
  }

  const latestVersion = cleanVersion(latest.tag_name);
  const currentVersion = cleanVersion(Application.nativeApplicationVersion ?? '0');
  AppLogger.info(TAG, `Cek update: terpasang v${currentVersion}, terbaru v${latestVersion}`);
  if (compareVersions(latestVersion, currentVersion) <= 0) return null;

  const apk = (latest.assets ?? []).find((asset) => asset.name?.toLowerCase().endsWith('.apk'));
  if (!apk?.browser_download_url) {
    AppLogger.warn(TAG, `Rilis v${latestVersion} tidak punya berkas .apk.`);
    return null;
  }
  return { version: latestVersion, apkUrl: apk.browser_download_url };
}
