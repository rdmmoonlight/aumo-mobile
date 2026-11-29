package com.aumomobile.app.correctingentry

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.aumomobile.app.core.CurrencyFormatter
import com.aumomobile.app.reports.journals.JournalReportEntry
import com.aumomobile.app.ui.theme.AumoColors
import com.aumomobile.app.ui.theme.AumoDimens
import java.text.SimpleDateFormat
import java.util.Locale

private const val DEFAULT_PERIOD_LABEL = "Belum ada periode dipilih"

private val inputDateTimeFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US)
private val displayDateFormat = SimpleDateFormat("dd MMM yyyy", Locale("in", "ID"))

/**
 * Daftar entri yang dapat dikoreksi (General dan Adjusting, periode terpilih).
 * Mengetuk satu entri membuka form Correcting Entry.
 */
@Composable
fun CorrectingEntryPickerScreen(
    entries: List<JournalReportEntry>,
    selectedPeriodName: String?,
    isPeriodClosed: Boolean,
    isLoading: Boolean,
    onBackClick: () -> Unit,
    onSelect: (JournalReportEntry) -> Unit,
) {
    Scaffold(
        containerColor = AumoColors.Background,
        topBar = {
            Row(
                modifier =
                    Modifier
                        .fillMaxWidth()
                        .background(AumoColors.Background)
                        .padding(horizontal = AumoDimens.SpacingSmall, vertical = AumoDimens.SpacingSmall),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onBackClick) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Kembali",
                        tint = AumoColors.TextPrimary,
                    )
                }
                Text(
                    text = "Correcting Entry",
                    color = AumoColors.TextPrimary,
                    fontWeight = FontWeight.Bold,
                    fontSize = MaterialTheme.typography.titleLarge.fontSize,
                )
            }
        },
    ) { innerPadding ->
        Column(
            modifier =
                Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(horizontal = AumoDimens.SpacingLarge),
        ) {
            Text(
                text = "${selectedPeriodName ?: DEFAULT_PERIOD_LABEL} \u00B7 Pilih entri yang akan dikoreksi",
                color = AumoColors.TextMuted,
                fontSize = MaterialTheme.typography.bodyMedium.fontSize,
                modifier = Modifier.fillMaxWidth(),
            )

            if (isPeriodClosed) {
                Spacer(modifier = Modifier.height(AumoDimens.SpacingSmall))
                Text(
                    text = "Periode ini sudah ditutup. Entri koreksi dicatat pada tanggal yang Anda pilih di form.",
                    color = AumoColors.Bad,
                    fontSize = MaterialTheme.typography.bodySmall.fontSize,
                )
            }

            if (entries.isEmpty()) {
                Box(modifier = Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                    Text(
                        text = if (isLoading) "Memuat..." else "Belum ada entri yang dapat dikoreksi.",
                        color = AumoColors.TextMuted,
                        fontSize = MaterialTheme.typography.bodyMedium.fontSize,
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.weight(1f).fillMaxWidth(),
                    contentPadding = PaddingValues(top = AumoDimens.SpacingLarge, bottom = AumoDimens.SpacingLarge),
                    verticalArrangement = Arrangement.spacedBy(AumoDimens.SpacingSmall),
                ) {
                    items(entries, key = { "${it.journalType}-${it.id}" }) { entry ->
                        PickerEntryCard(entry = entry, onClick = { onSelect(entry) })
                    }
                }
            }
        }
    }
}

@Composable
private fun PickerEntryCard(
    entry: JournalReportEntry,
    onClick: () -> Unit,
) {
    val total = entry.lines.orEmpty().sumOf { it.debit }
    Column(
        modifier =
            Modifier
                .fillMaxWidth()
                .background(AumoColors.Surface, RoundedCornerShape(8.dp))
                .clickable(onClick = onClick)
                .padding(AumoDimens.SpacingLarge),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Text(
                text = entry.transactionNumber,
                color = AumoColors.TextPrimary,
                fontWeight = FontWeight.Bold,
                fontSize = MaterialTheme.typography.bodyMedium.fontSize,
                modifier = Modifier.weight(1f),
            )
            Text(
                text = entry.journalType,
                color = AumoColors.TextMuted,
                fontSize = MaterialTheme.typography.labelSmall.fontSize,
            )
        }
        Spacer(modifier = Modifier.height(4.dp))
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Text(
                text = formatDate(entry.entryDate),
                color = AumoColors.TextMuted,
                fontSize = MaterialTheme.typography.bodySmall.fontSize,
                modifier = Modifier.weight(1f),
            )
            Text(
                text = CurrencyFormatter.format(total),
                color = AumoColors.TextPrimary,
                fontSize = MaterialTheme.typography.bodySmall.fontSize,
            )
        }
    }
}

private fun formatDate(raw: String): String =
    try {
        displayDateFormat.format(inputDateTimeFormat.parse("${raw.substringBefore("T")}T00:00:00")!!)
    } catch (e: Exception) {
        raw
    }
