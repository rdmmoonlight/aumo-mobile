package com.aumomobile.app.correctingentry

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.aumomobile.app.network.SingleFlight
import com.aumomobile.app.network.safeBody
import com.aumomobile.app.reports.journals.JournalReportApi
import com.aumomobile.app.reports.journals.JournalReportEntry
import com.aumomobile.app.reports.journals.JournalReportResponse
import io.ktor.client.statement.HttpResponse
import io.ktor.http.isSuccess
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive

// Menyiapkan daftar entri (General + Adjusting, periode terpilih) yang dapat
// dikoreksi. Memakai endpoint laporan jurnal yang sudah ada; tidak ada
// endpoint baru.
class CorrectingEntryPickerViewModel : ViewModel() {
    private val reportApi = JournalReportApi()
    private val flight = SingleFlight()

    var entries: List<JournalReportEntry> by mutableStateOf(emptyList())
        private set
    var selectedPeriodName: String? by mutableStateOf(null)
        private set
    var isPeriodClosed: Boolean by mutableStateOf(false)
        private set
    var isLoading: Boolean by mutableStateOf(false)
        private set
    var snackbarMessage: String? by mutableStateOf(null)
        private set

    fun load() {
        flight.launch(viewModelScope, replace = true) {
            isLoading = true
            try {
                val general = fetch { reportApi.getGeneralJournal() }
                val adjusting = fetch { reportApi.getAdjustingJournal() }

                if (general == null && adjusting == null) {
                    entries = emptyList()
                    snackbarMessage = "Gagal memuat daftar jurnal."
                    return@launch
                }

                val merged = general?.entries.orEmpty() + adjusting?.entries.orEmpty()
                entries = merged.sortedWith(compareByDescending<JournalReportEntry> { it.entryDate }.thenByDescending { it.id })
                val reference = general ?: adjusting
                selectedPeriodName = reference?.selectedPeriodName
                isPeriodClosed = reference?.isPeriodClosed ?: false
                if (general == null || adjusting == null) {
                    snackbarMessage = "Sebagian jurnal gagal dimuat."
                }
            } catch (c: CancellationException) {
                throw c
            } catch (t: Throwable) {
                com.aumomobile.app.crashlog.AppLogger.error("CorrectingEntryPickerViewModel", "Error tertangkap", t)
                entries = emptyList()
                snackbarMessage = t.message ?: "Koneksi gagal."
            } finally {
                isLoading = false
            }
        }
    }

    // Mengembalikan null bila respons gagal atau bukan JSON yang valid.
    private suspend fun fetch(call: suspend () -> HttpResponse): JournalReportResponse? {
        val response = call()
        val body = runCatching { response.safeBody<JournalReportResponse>() }.getOrNull()
        // runCatching ikut menelan CancellationException; pastikan pembatalan tetap berlaku.
        currentCoroutineContext().ensureActive()
        return body?.takeIf { response.status.isSuccess() && it.success }
    }

    fun clearSnackbar() {
        snackbarMessage = null
    }
}
