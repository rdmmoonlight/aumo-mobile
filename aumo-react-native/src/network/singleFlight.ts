// Mencegah request kembar untuk pemuatan data yang sama. Padanan SingleFlight.kt.
//
// Layar memuat data saat mount DAN saat fokus kembali, sehingga tanpa penjaga ini
// setiap layar mengirim dua request identik ke server Render yang kecil.
//
// - replace = false: bila pemuatan sebelumnya masih berjalan, panggilan baru diabaikan.
// - replace = true : pemuatan lama dibatalkan (signal.abort) lalu diganti, supaya hasil
//   basi tidak menimpa hasil baru. Blok wajib memeriksa signal.aborted sebelum
//   menulis state.
//
// JavaScript berjalan satu utas, sehingga tidak butuh sinkronisasi tambahan.
export class SingleFlight {
  private controller: AbortController | null = null;

  launch(block: (signal: AbortSignal) => Promise<void>, replace = false): void {
    if (this.controller !== null) {
      if (!replace) return;
      this.controller.abort();
    }
    const controller = new AbortController();
    this.controller = controller;
    block(controller.signal)
      .catch(() => {
        // Galat ditangani pemanggil di dalam blok; di sini hanya menjaga agar tidak ada
        // unhandled rejection dan penanda "sedang berjalan" tetap dibersihkan.
      })
      .finally(() => {
        if (this.controller === controller) this.controller = null;
      });
  }
}
