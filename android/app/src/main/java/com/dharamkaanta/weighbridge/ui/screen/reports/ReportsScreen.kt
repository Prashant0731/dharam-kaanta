package com.dharamkaanta.weighbridge.ui.screen.reports

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.data.model.Settings
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.PrimaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.InfoRow
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import com.dharamkaanta.weighbridge.util.DateUtils
import com.dharamkaanta.weighbridge.util.ExportUtils
import com.dharamkaanta.weighbridge.util.ToastUtils
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import androidx.compose.material.icons.filed.FileDownload
import androidx.compose.material.icons.filed.Print
import androidx.compose.material.icons.filed.FilterList
import androidx.compose.foundation.layout.Spacer

@Composable
fun ReportsScreen(
    entries: List<Entry>,
    settings: Settings,
    onExport: (ExportUtils.ExportFormat) -> Unit,
    onPrintSlip: (Entry) -> Unit,
    onFilterClick: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var selectedFormat by remember { mutableStateOf(ExportUtils.ExportFormat.EXCEL) }
    var showExportDialog by remember { mutableStateOf(false) }
    
    val totalNetWeight = entries.sumOf { it.netWeight }
    val totalGross = entries.sumOf { it.gross }
    val totalTare = entries.sumOf { it.tare }
    
    DharamKaantaTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Summary Cards
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                SummaryCard(
                    title = \"Total Entries\",
                    value = entries.size.toString(),
                    icon = androidx.compose.material.icons.filed.Assignment,
                    color = DharamKaantaColors.PrimaryBlue
                )
                SummaryCard(
                    title = \"Total Gross\",
                    value = \"\ T\",
                    icon = androidx.compose.material.icons.filed.Scale,
                    color = DharamKaantaColors.GrossWeightColor
                )
                SummaryCard(
                    title = \"Total Tare\",
                    value = \"\ T\",
                    icon = androidx.compose.material.icons.filed.Scale,
                    color = DharamKaantaColors.TareWeightColor
                )
                SummaryCard(
                    title = \"Total Net\",
                    value = \"\ T\",
                    icon = androidx.compose.material.icons.filed.TrendingUp,
                    color = DharamKaantaColors.NetWeightColor
                )
            }
            
            // Export Actions
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = \"Export Report\",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = DharamKaantaColors.TextPrimary
                        )
                        PrimaryButton(
                            text = \"Export\",
                            onClick = { showExportDialog = true },
                            icon = FileDownload
                        )
                    }
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = \"\ entries will be exported\",
                        fontSize = 14.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                }
            }
            
            // Entries List
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp)
                    .weight(1f),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = \"All Entries\",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = DharamKaantaColors.TextPrimary
                        )
                        androidx.compose.material3.IconButton(onClick = onFilterClick) {
                            Icon(FilterList, contentDescription = \"Filter\")
                        }
                    }
                    
                    if (entries.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Icon(
                                    painterResource(\"ic_assignment\"),
                                    contentDescription = \"\",
                                    tint = DharamKaantaColors.TextSecondary,
                                    modifier = Modifier.size(48.dp)
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                Text(
                                    text = \"No entries found\",
                                    fontSize = 16.sp,
                                    color = DharamKaantaColors.TextSecondary
                                )
                            }
                        }
                    } else {
                        LazyColumn(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            items(entries) { entry ->
                                EntryReportItem(
                                    entry = entry,
                                    onPrint = { onPrintSlip(entry) }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
    
    // Export Dialog
    if (showExportDialog) {
        ExportDialog(
            onDismiss = { showExportDialog = false },
            onExport = { format ->
                showExportDialog = false
                onExport(format)
            }
        )
    }
}

@Composable
fun SummaryCard(
    title: String,
    value: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    color: Color
) {
    Card(
        modifier = Modifier
            .weight(1f)
            .height(100.dp),
        elevation = 2.dp
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(icon, contentDescription = \"\", tint = color, modifier = Modifier.size(28.dp))
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = value,
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                color = DharamKaantaColors.TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = title,
                fontSize = 12.sp,
                color = DharamKaantaColors.TextSecondary
            )
        }
    }
}

@Composable
fun EntryReportItem(
    entry: Entry,
    onPrint: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        elevation = 1.dp
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = entry.vehicleNo,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = DharamKaantaColors.TextPrimary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Text(
                            text = \"\ \\",
                            fontSize = 12.sp,
                            color = DharamKaantaColors.TextSecondary
                        )
                        Text(
                            text = entry.invoiceNo,
                            fontSize = 12.sp,
                            color = DharamKaantaColors.PrimaryBlue
                        )
                    }
                }
                Column(
                    horizontalAlignment = Alignment.End
                ) {
                    Text(
                        text = \"\ Kg\",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = DharamKaantaColors.NetWeightColor
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    EntryTypeBadge(entryType = entry.entryExit)
                }
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                InfoRow(label = \"Gross\", value = \"\ Kg\")
                InfoRow(label = \"Tare\", value = \"\ Kg\")
                InfoRow(label = \"Material\", value = entry.material)
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End
            ) {
                androidx.compose.material3.TextButton(
                    onClick = onPrint,
                    modifier = Modifier.padding(top = 8.dp)
                ) {
                    Text(
                        text = \"Print Slip\",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Medium,
                        color = DharamKaantaColors.PrimaryBlue
                    )
                }
            }
        }
    }
}

@Composable
fun EntryTypeBadge(entryType: String) {
    val (backgroundColor, textColor) = when (entryType.uppercase()) {
        \"ENTRY\" -> DharamKaantaColors.EntryGreen to Color.White
        \"EXIT\" -> DharamKaantaColors.ExitRed to Color.White
        \"GROSS ONLY\" -> DharamKaantaColors.GrossOnlyBlue to Color.White
        \"TARE ONLY\" -> DharamKaantaColors.TareOnlyOrange to Color.White
        else -> DharamKaantaColors.PrimaryBlue to Color.White
    }
    
    androidx.compose.material3.Text(
        text = entryType,
        fontSize = 10.sp,
        fontWeight = FontWeight.Bold,
        color = textColor,
        modifier = Modifier
            .padding(horizontal = 8.dp, vertical = 2.dp)
            .background(backgroundColor, RoundedCornerShape(4.dp))
    )
}

@Composable
fun ExportDialog(
    onDismiss: () -> Unit,
    onExport: (ExportUtils.ExportFormat) -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        // Background
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black.copy(alpha = 0.5f))
        )
        
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            elevation = 8.dp
        ) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text(
                    text = \"Export Report\",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = DharamKaantaColors.TextPrimary
                )
                Spacer(modifier = Modifier.height(16.dp))
                
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    ExportFormatOption(
                        format = ExportUtils.ExportFormat.EXCEL,
                        title = \"Excel (.xlsx)\",
                        description = \"Spreadsheet with all data\",
                        icon = androidx.compose.material.icons.filed.TableChart,
                        onClick = { onExport(ExportUtils.ExportFormat.EXCEL) }
                    )
                    ExportFormatOption(
                        format = ExportUtils.ExportFormat.PDF,
                        title = \"PDF (.pdf)\",
                        description = \"Formatted printable report\",
                        icon = androidx.compose.material.icons.filed.PictureAsPdf,
                        onClick = { onExport(ExportUtils.ExportFormat.PDF) }
                    )
                    ExportFormatOption(
                        format = ExportUtils.ExportFormat.WORD,
                        title = \"Word (.doc)\",
                        description = \"Document format\",
                        icon = androidx.compose.material.icons.filed.Description,
                        onClick = { onExport(ExportUtils.ExportFormat.WORD) }
                    )
                }
                
                Spacer(modifier = Modifier.height(16.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End
                ) {
                    androidx.compose.material3.TextButton(onClick = onDismiss) {
                        Text(text = \"Cancel\")
                    }
                }
            }
        }
    }
}

@Composable
fun ExportFormatOption(
    format: ExportUtils.ExportFormat,
    title: String,
    description: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        elevation = 1.dp,
        onClick = onClick
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = \"\", tint = DharamKaantaColors.PrimaryBlue, modifier = Modifier.size(24.dp))
            Spacer(modifier = Modifier.width(16.dp))
            Column {
                Text(
                    text = title,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Medium,
                    color = DharamKaantaColors.TextPrimary
                )
                Text(
                    text = description,
                    fontSize = 12.sp,
                    color = DharamKaantaColors.TextSecondary
                )
            }
        }
    }
}