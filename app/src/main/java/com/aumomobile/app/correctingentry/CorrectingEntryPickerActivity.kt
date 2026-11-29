package com.aumomobile.app.correctingentry

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import com.aumomobile.app.journalentry.JournalEntryActivity
import com.aumomobile.app.ui.components.SnackbarMessageHost
import com.aumomobile.app.ui.theme.AumoTheme

// Langkah 1 Correcting Entry: pilih entri yang salah. Langkah 2 (form koreksi)
// memakai JournalEntryActivity dalam mode koreksi, sehingga tampilan form
// identik dengan Journal Entry biasa.
class CorrectingEntryPickerActivity : ComponentActivity() {
    private val viewModel: CorrectingEntryPickerViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            AumoTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CorrectingEntryPickerScreen(
                        entries = viewModel.entries,
                        selectedPeriodName = viewModel.selectedPeriodName,
                        isPeriodClosed = viewModel.isPeriodClosed,
                        isLoading = viewModel.isLoading,
                        onBackClick = { finish() },
                        onSelect = { entry ->
                            startActivity(
                                Intent(this@CorrectingEntryPickerActivity, JournalEntryActivity::class.java)
                                    .putExtra(JournalEntryActivity.EXTRA_CORRECTING_ENTRY_ID, entry.id),
                            )
                        },
                    )
                    SnackbarMessageHost(
                        message = viewModel.snackbarMessage,
                        onConsumed = { viewModel.clearSnackbar() },
                    )
                }
            }
        }
    }

    // Dimuat ulang saat kembali dari form agar entri koreksi yang baru
    // disimpan langsung muncul di daftar.
    override fun onResume() {
        super.onResume()
        viewModel.load()
    }
}
