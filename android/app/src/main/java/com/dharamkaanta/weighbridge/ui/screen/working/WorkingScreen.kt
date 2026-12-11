package com.dharamkaanta.weighbridge.ui.screen.working

import androidx.compose.foundation.background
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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.VisualTransformation
import androidx.compose.material3.Card
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.MenuAnchorType
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.data.model.EntryExitType
import com.dharamkaanta.weighbridge.data.model.Photos
import com.dharamkaanta.weighbridge.data.model.Settings
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.DangerButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.PrimaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.SecondaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.InfoRow
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import com.dharamkaanta.weighbridge.util.DateUtils
import com.dharamkaanta.weighbridge.util.ToastUtils
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filed.Refresh
import androidx.compose.material.icons.filed.Print
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filed.Image
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height

@Composable
fun WorkingScreen(
    settings: Settings,
    onSave: (Entry) -> Unit,
    onPrint: (Entry) -> Unit,
    onClear: () -> Unit,
    onTakePhoto: (String, (String) -> Unit) -> Unit,
    initialEntry: Entry? = null
) {
    val context = LocalContext.current
    
    // Form state
    var date by remember { mutableStateOf(DateUtils.today()) }
    var time by remember { mutableStateOf(DateUtils.now()) }
    var vehicleNo by remember { mutableStateOf(initialEntry?.vehicleNo ?: \"\") }
    var partyName by remember { mutableStateOf(initialEntry?.partyName ?: \"\") }
    var material by remember { mutableStateOf(initialEntry?.material ?: \"\") }
    var gross by remember { mutableStateOf(initialEntry?.gross.toString() ?: \"\") }
    var tare by remember { mutableStateOf(initialEntry?.tare.toString() ?: \"\") }
    var entryExit by remember { mutableStateOf(initialEntry?.entryExit ?: \"Entry\") }
    var remark by remember { mutableStateOf(initialEntry?.remark ?: \"\") }
    var invoiceNo by remember { mutableStateOf(initialEntry?.invoiceNo ?: \"\") }
    var operator by remember { mutableStateOf(initialEntry?.operator ?: settings.activeOperator) }
    var photos by remember { mutableStateOf(initialEntry?.photos ?: Photos()) }
    var isSaving by remember { mutableStateOf(false) }
    var showInvoiceModal by remember { mutableStateOf(false) }
    var newInvoiceNo by remember { mutableStateOf(generateInvoiceNo()) }
    
    val netWeight = (gross.toDoubleOrNull() ?: 0.0) - (tare.toDoubleOrNull() ?: 0.0)
    val hasRequiredData = vehicleNo.isNotBlank() && gross.isNotBlank() && tare.isNotBlank()
    
    DharamKaantaTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Header
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                androidx.compose.foundation.layout.Box(modifier = Modifier.padding(16.dp)) {
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column {
                                Text(
                                    text = initialEntry?.let { \"Editing \\" } ?: \"New Entry - Weighbridge\",
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = DharamKaantaColors.TextPrimary
                                )
                                Text(
                                    text = invoiceNo.ifBlank { \"Auto-generate\" },
                                    fontSize = 14.sp,
                                    color = DharamKaantaColors.PrimaryBlue
                                )
                            }
                        }
                    }
                }
            }
            
            // Form Fields
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Left Column
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        // Vehicle Number
                        OutlinedTextField(
                            value = vehicleNo,
                            onValueChange = { vehicleNo = it.uppercase() },
                            label = { Text(\"Vehicle Number\") },
                            modifier = Modifier.fillMaxWidth(),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                            singleLine = true
                        )
                        
                        // Party Name
                        OutlinedTextField(
                            value = partyName,
                            onValueChange = { partyName = it },
                            label = { Text(\"Party Name\") },
                            modifier = Modifier.fillMaxWidth(),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                            singleLine = true
                        )
                        
                        // Gross Weight
                        OutlinedTextField(
                            value = gross,
                            onValueChange = { gross = it },
                            label = { Text(\"Gross Weight (Kg)\") },
                            modifier = Modifier.fillMaxWidth(),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true
                        )
                        
                        // Tare Weight
                        OutlinedTextField(
                            value = tare,
                            onValueChange = { tare = it },
                            label = { Text(\"Tare Weight (Kg)\") },
                            modifier = Modifier.fillMaxWidth(),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true
                        )
                    }
                    
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                    
                    // Net Weight Display
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = \"Net Weight (Kg)\",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Medium,
                            color = DharamKaantaColors.TextPrimary
                        )
                        Box(
                            modifier = Modifier
                                .padding(16.dp)
                                .background(
                                    if (netWeight < 0 && gross.toDoubleOrNull() != 0.0) DharamKaantaColors.WarningOrange.copy(alpha = 0.1f)
                                    else DharamKaantaColors.NetWeightColor.copy(alpha = 0.1f),
                                    RoundedCornerShape(8.dp)
                                )
                        ) {
                            Text(
                                text = String.format(\"%.2f\", netWeight),
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (netWeight < 0 && gross.toDoubleOrNull() != 0.0) DharamKaantaColors.WarningOrange else DharamKaantaColors.NetWeightColor
                            )
                        }
                    }
                    
                    // Right Column Fields
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        // Material
                        ExposedDropdownMenuBox(
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            var expanded by remember { mutableStateOf(false) }
                            OutlinedTextField(
                                value = material,
                                onValueChange = { material = it },
                                label = { Text(\"Material\") },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .fillMaxWidth(),
                                trailingIcon = {
                                    androidx.compose.material3.Icon(
                                        if (expanded) androidx.compose.material.icons.filled.KeyboardArrowUp else androidx.compose.material.icons.filled.KeyboardArrowDown,
                                        contentDescription = \"\"
                                    )
                                },
                                readOnly = true
                            )
                            DropdownMenu(
                                expanded = expanded,
                                onDismissRequest = { expanded = false }
                            ) {
                                settings.materials.forEach { mat ->
                                    DropdownMenuItem(
                                        text = { Text(mat) },
                                        onClick = {
                                            material = mat
                                            expanded = false
                                        }
                                    )
                                }
                            }
                        }
                        
                        // Remark
                        OutlinedTextField(
                            value = remark,
                            onValueChange = { remark = it },
                            label = { Text(\"Remark\") },
                            modifier = Modifier.fillMaxWidth(),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                            singleLine = true
                        )
                        
                        // Invoice No
                        OutlinedTextField(
                            value = invoiceNo,
                            onValueChange = { invoiceNo = it },
                            label = { Text(\"Invoice\") },
                            modifier = Modifier.fillMaxWidth(),
                            placeholder = { Text(\"Auto (\)\") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                            singleLine = true
                        )
                        
                        // Entry/Exit Dropdown
                        ExposedDropdownMenuBox(
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            var expanded by remember { mutableStateOf(false) }
                            OutlinedTextField(
                                value = entryExit,
                                onValueChange = { entryExit = it },
                                label = { Text(\"Entry / Exit\") },
                                modifier = Modifier.fillMaxWidth(),
                                trailingIcon = {
                                    androidx.compose.material3.Icon(
                                        if (expanded) androidx.compose.material.icons.filled.KeyboardArrowUp else androidx.compose.material.icons.filled.KeyboardArrowDown,
                                        contentDescription = \"\"
                                    )
                                },
                                readOnly = true
                            )
                            DropdownMenu(
                                expanded = expanded,
                                onDismissRequest = { expanded = false }
                            ) {
                                EntryExitType.values().forEach { type ->
                                    DropdownMenuItem(
                                        text = { Text(type.name.replace(\"_\", \" \")) },
                                        onClick = {
                                            entryExit = type.name.replace(\"_\", \" \")
                                            expanded = false
                                        }
                                    )
                                }
                            }
                        }
                    }
                }
            }
            
            // Photo Cards
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = \"Photos\",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = DharamKaantaColors.TextPrimary
                    )
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(16.dp))
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        PhotoCaptureCard(
                            label = \"Vehicle Photo\",
                            imageBase64 = photos.vehicle,
                            onClick = { onTakePhoto(\"vehicle\") { photos = photos.copy(vehicle = it) } }
                        )
                        PhotoCaptureCard(
                            label = \"Gross Weight Photo\",
                            imageBase64 = photos.gross,
                            onClick = { onTakePhoto(\"gross\") { photos = photos.copy(gross = it) } }
                        )
                        PhotoCaptureCard(
                            label = \"Tare Weight Photo\",
                            imageBase64 = photos.tare,
                            onClick = { onTakePhoto(\"tare\") { photos = photos.copy(tare = it) } }
                        )
                    }
                }
            }
            
            // Bottom Actions
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        PrimaryButton(
                            text = initialEntry != null ? \"Update Entry\" : \"Save Entry\",
                            onClick = {
                                if (hasRequiredData && !isSaving) {
                                    isSaving = true
                                    CoroutineScope(Dispatchers.IO).launch {
                                        val entry = buildEntry()
                                        onSave(entry)
                                        isSaving = false
                                    }
                                } else {
                                    ToastUtils.show(context, \"Please fill Vehicle No., Gross Weight, and Tare Weight\")
                                }
                            },
                            enabled = hasRequiredData && !isSaving,
                            icon = Save
                        )
                        DangerButton(
                            text = \"Clear Form\",
                            onClick = onClear
                        )
                        PrimaryButton(
                            text = \"Generate Report\",
                            onClick = {
                                if (hasRequiredData) {
                                    val entry = buildEntry()
                                    onPrint(entry)
                                } else {
                                    ToastUtils.show(context, \"Please fill Vehicle No., Gross Weight, and Tare Weight\")
                                }
                            },
                            enabled = hasRequiredData,
                            icon = Print
                        )
                    }
                }
            }
        }
    }
    
    fun buildEntry(): Entry {
        return Entry(
            id = initialEntry?.id ?: 0,
            invoiceNo = invoiceNo.ifBlank { generateInvoiceNo() },
            date = date,
            time = time,
            vehicleNo = vehicleNo.trim().uppercase(),
            partyName = partyName.trim(),
            material = material.trim(),
            gross = gross.toDoubleOrNull() ?: 0.0,
            tare = tare.toDoubleOrNull() ?: 0.0,
            net = netWeight,
            entryExit = entryExit,
            remark = remark.trim().ifBlank { \"-\" },
            operator = operator,
            photos = photos,
            synced = false
        )
    }
    
    fun generateInvoiceNo(): String {
        return \"INV-\\"
    }
}

@Composable
fun PhotoCaptureCard(
    label: String,
    imageBase64: String?,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .weight(1f)
            .height(160.dp),
        elevation = 1.dp,
        onClick = onClick
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = label,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                color = DharamKaantaColors.TextSecondary
            )
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .background(DharamKaantaColors.surfaceVariant, RoundedCornerShape(8.dp)),
                contentAlignment = Alignment.Center
            ) {
                imageBase64?.let {
                    // In a real app, use Coil or similar to load base64 image
                    // For now, show placeholder
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        androidx.compose.material3.Icon(
                            androidx.compose.material.icons.filled.CheckCircle,
                            contentDescription = \"\",
                            tint = DharamKaantaColors.SuccessGreen,
                            modifier = Modifier.size(48.dp)
                        )
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = \"Photo captured\",
                            fontSize = 12.sp,
                            color = DharamKaantaColors.TextSecondary
                        )
                    }
                } ?: Column(
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    androidx.compose.material3.Icon(
                        CameraAlt,
                        contentDescription = \"\",
                        tint = DharamKaantaColors.TextSecondary,
                        modifier = Modifier.size(48.dp)
                    )
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = \"Tap to capture\",
                        fontSize = 12.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                }
            }
        }
    }
}