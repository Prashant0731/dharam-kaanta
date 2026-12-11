package com.dharamkaanta.weighbridge.ui.screen.backup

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.ProgressIndicator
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
import com.dharamkaanta.weighbridge.data.model.User
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.PrimaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.DangerButton
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import com.dharamkaanta.weighbridge.util.ExportUtils
import com.dharamkaanta.weighbridge.util.ToastUtils
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import androidx.compose.material.icons.filed.FileDownload
import androidx.compose.material.icons.filed.FileUpload
import androidx.compose.material.icons.filed.CloudUpload
import androidx.compose.material.icons.filed.CloudDownload
import androidx.compose.material.icons.filed.Delete
import androidx.compose.foundation.layout.Spacer

@Composable
fun BackupScreen(
    entries: List<Entry>,
    settings: Settings,
    users: List<User>,
    onExportBackup: () -> Unit,
    onImportBackup: () -> Unit,
    onSyncToCloud: () -> Unit,
    onRestoreFromCloud: () -> Unit,
    onClearAllData: () -> Unit
) {
    var isExporting by remember { mutableStateOf(false) }
    var isImporting by remember { mutableStateOf(false) }
    var isSyncing by remember { mutableStateOf(false) }
    var isRestoring by remember { mutableStateOf(false) }
    var showClearConfirm by remember { mutableStateOf(false) }
    
    val context = androidx.compose.ui.platform.LocalContext.current
    
    DharamKaantaTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Data Summary
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(text = \"Data Summary\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        SummaryCard(
                            title = \"Entries\",
                            value = entries.size.toString(),
                            icon = androidx.compose.material.icons.filed.Assignment,
                            color = DharamKaantaColors.PrimaryBlue
                        )
                        SummaryCard(
                            title = \"Users\",
                            value = users.size.toString(),
                            icon = androidx.compose.material.icons.filled.Person,
                            color = DharamKaantaColors.SuccessGreen
                        )
                        SummaryCard(
                            title = \"Settings\",
                            value = \"Configured\",
                            icon = androidx.compose.material.icons.filled.Settings,
                            color = DharamKaantaColors.WarningOrange
                        )
                        SummaryCard(
                            title = \"Last Backup\",
                            value = \"Never\",
                            icon = androidx.compose.material.icons.filed.AccessTime,
                            color = DharamKaantaColors.TextSecondary
                        )
                    }
                }
            }
            
            // Local Backup
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(text = \"Local Backup\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Text(
                        text = \"Backup all data (entries, settings, users) to a JSON file on your device.\",
                        fontSize = 14.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        PrimaryButton(
                            text = \"Export Backup\",
                            onClick = onExportBackup,
                            enabled = !isExporting,
                            icon = FileDownload
                        )
                        PrimaryButton(
                            text = \"Import Backup\",
                            onClick = onImportBackup,
                            enabled = !isImporting,
                            icon = FileUpload
                        )
                    }
                    
                    if (isExporting || isImporting) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.Center
                        ) {
                            ProgressIndicator()
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(text = if (isExporting) \"Exporting...\" else \"Importing...\")
                        }
                    }
                }
            }
            
            // Cloud Sync
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(text = \"Cloud Sync\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Text(
                        text = \"Sync data with cloud backend server.\",
                        fontSize = 14.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        PrimaryButton(
                            text = \"Sync to Cloud\",
                            onClick = onSyncToCloud,
                            enabled = !isSyncing,
                            icon = CloudUpload
                        )
                        SecondaryButton(
                            text = \"Restore from Cloud\",
                            onClick = onRestoreFromCloud,
                            enabled = !isRestoring,
                            icon = CloudDownload
                        )
                    }
                    
                    if (isSyncing || isRestoring) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.Center
                        ) {
                            ProgressIndicator()
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(text = if (isSyncing) \"Syncing...\" else \"Restoring...\")
                        }
                    }
                }
            }
            
            // Danger Zone
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = \"Danger Zone\", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = DharamKaantaColors.ErrorRed)
                        Icon(Delete, contentDescription = \"\", tint = DharamKaantaColors.ErrorRed)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    
                    Text(
                        text = \"These actions are irreversible. Use with caution.\",
                        fontSize = 14.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    DangerButton(
                        text = \"Clear All Data\",
                        onClick = { showClearConfirm = true }
                    )
                }
            }
        }
    }
    
    // Clear Confirm Dialog
    if (showClearConfirm) {
        ConfirmDialog(
            title = \"Clear All Data\",
            message = \"This will permanently delete all entries, settings, and users. This action cannot be undone.\",
            onConfirm = {
                showClearConfirm = false
                onClearAllData()
            },
            onDismiss = { showClearConfirm = false }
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
        elevation = 1.dp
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
fun ConfirmDialog(
    title: String,
    message: String,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit
) {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black.copy(alpha = 0.5f)),
            contentAlignment = Alignment.Center
        ) {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                elevation = 8.dp
            ) {
                Column(modifier = Modifier.padding(24.dp)) {
                    Text(
                        text = title,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = DharamKaantaColors.ErrorRed
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = message,
                        fontSize = 16.sp,
                        color = DharamKaantaColors.TextPrimary
                    )
                    Spacer(modifier = Modifier.height(24.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.End
                    ) {
                        androidx.compose.material3.TextButton(onClick = onDismiss) {
                            Text(text = \"Cancel\", fontSize = 16.sp)
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        DangerButton(
                            text = \"Confirm\",
                            onClick = onConfirm
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: androidx.compose.ui.graphics.vector.ImageVector? = null
) {
    androidx.compose.material3.Button(
        onClick = onClick,
        modifier = modifier
            .weight(1f)
            .height(48.dp),
        enabled = enabled,
        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = DharamKaantaColors.PrimaryBlue.copy(alpha = 0.1f),
            contentColor = DharamKaantaColors.PrimaryBlue
        )
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            icon?.let {
                Icon(it, contentDescription = \"\", modifier = Modifier.size(20.dp))
                Spacer(modifier = Modifier.width(8.dp))
            }
            Text(text = text, fontWeight = FontWeight.Medium, fontSize = 16.sp)
        }
    }
}