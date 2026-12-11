package com.dharamkaanta.weighbridge.ui.screen.settings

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
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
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
import com.dharamkaanta.weighbridge.data.model.Settings
import com.dharamkaanta.weighbridge.data.model.User
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.PrimaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.SecondaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.InfoRow
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filed.Add
import androidx.compose.material.icons.filed.Edit
import androidx.compose.material.icons.filed.Delete
import androidx.compose.material.icons.filed.Lock
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType

@Composable
fun SettingsScreen(
    settings: Settings,
    users: List<User>,
    onSettingsChange: (Settings) -> Unit,
    onAddUser: (User) -> Unit,
    onUpdateUser: (User) -> Unit,
    onDeleteUser: (String) -> Unit,
    onChangePin: (String) -> Unit,
    onSyncUsers: () -> Unit,
    onTestSheets: () -> Unit,
    onSyncSheets: () -> Unit
) {
    var activeTab by remember { mutableStateOf(0) }
    var title by remember { mutableStateOf(settings.title) }
    var subtitle by remember { mutableStateOf(settings.subtitle) }
    var address by remember { mutableStateOf(settings.address) }
    var gst by remember { mutableStateOf(settings.gst) }
    var pin by remember { mutableStateOf(settings.pin) }
    var activeOperator by remember { mutableStateOf(settings.activeOperator) }
    var newOperatorName by remember { mutableStateOf(\"\") }
    var newMaterial by remember { mutableStateOf(\"\") }
    var newParty by remember { mutableStateOf(\"\") }
    var newVehicle by remember { mutableStateOf(\"\") }
    var newUserName by remember { mutableStateOf(\"\") }
    var newUserRole by remember { mutableStateOf(\"operator\") }
    var newUserPin by remember { mutableStateOf(\"\") }
    var editingUser: User? by remember { mutableStateOf(null) }
    
    val tabs = listOf(\"General\", \"Operators\", \"Materials\", \"Parties\", \"Vehicles\", \"Users\", \"Sync\")
    
    DharamKaantaTheme {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            // Top App Bar
            TopAppBar(
                title = { Text(text = \"Settings\", fontWeight = FontWeight.Bold) },
                colors = androidx.compose.material3.TopAppBarDefaults.topAppBarColors(
                    containerColor = DharamKaantaColors.PrimaryBlue,
                    titleContentColor = Color.White
                )
            )
            
            // Tab Row
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                elevation = 1.dp
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    tabs.forEachIndexed { index, tab ->
                        androidx.compose.material3.Text(
                            text = tab,
                            fontSize = 12.sp,
                            fontWeight = if (index == activeTab) FontWeight.Bold else FontWeight.Normal,
                            color = if (index == activeTab) DharamKaantaColors.PrimaryBlue else DharamKaantaColors.TextSecondary,
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp)
                                .background(
                                    if (index == activeTab) DharamKaantaColors.PrimaryBlue.copy(alpha = 0.1f) else Color.Transparent,
                                    RoundedCornerShape(8.dp)
                                )
                                .fillMaxWidth()
                                .wrapContentWidth(Alignment.Center)
                        )
                    }
                }
            }
            
            // Tab Content
            androidx.compose.foundation.layout.Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp)
            ) {
                when (activeTab) {
                    0 -> GeneralSettingsTab(
                        title = title, onTitleChange = { title = it },
                        subtitle = subtitle, onSubtitleChange = { subtitle = it },
                        address = address, onAddressChange = { address = it },
                        gst = gst, onGstChange = { gst = it },
                        pin = pin, onPinChange = { pin = it },
                        activeOperator = activeOperator, onActiveOperatorChange = { activeOperator = it },
                        operators = settings.operators,
                        onSave = { 
                            onSettingsChange(settings.copy(
                                title = title,
                                subtitle = subtitle,
                                address = address,
                                gst = gst,
                                pin = pin,
                                activeOperator = activeOperator
                            ))
                        }
                    )
                    1 -> OperatorsTab(
                        operators = settings.operators,
                        onAddOperator = { name ->
                            onSettingsChange(settings.copy(operators = settings.operators + name))
                        },
                        onRemoveOperator = { name ->
                            onSettingsChange(settings.copy(operators = settings.operators.filter { it != name }))
                        }
                    )
                    2 -> MaterialsTab(
                        materials = settings.materials,
                        onAddMaterial = { name ->
                            onSettingsChange(settings.copy(materials = settings.materials + name))
                        },
                        onRemoveMaterial = { name ->
                            onSettingsChange(settings.copy(materials = settings.materials.filter { it != name }))
                        }
                    )
                    3 -> PartiesTab(
                        parties = settings.parties,
                        onAddParty = { name ->
                            onSettingsChange(settings.copy(parties = settings.parties + name))
                        },
                        onRemoveParty = { name ->
                            onSettingsChange(settings.copy(parties = settings.parties.filter { it != name }))
                        }
                    )
                    4 -> VehiclesTab(
                        vehicles = settings.vehicles,
                        onAddVehicle = { name ->
                            onSettingsChange(settings.copy(vehicles = settings.vehicles + name))
                        },
                        onRemoveVehicle = { name ->
                            onSettingsChange(settings.copy(vehicles = settings.vehicles.filter { it != name }))
                        }
                    )
                    5 -> UsersTab(
                        users = users,
                        onAddUser = { name, role, pin ->
                            onAddUser(User(
                                id = java.util.UUID.randomUUID().toString(),
                                name = name,
                                role = role,
                                pin = pin
                            ))
                        },
                        onUpdateUser = onUpdateUser,
                        onDeleteUser = onDeleteUser
                    )
                    6 -> SyncTab(
                        onSyncUsers = onSyncUsers,
                        onTestSheets = onTestSheets,
                        onSyncSheets = onSyncSheets
                    )
                }
            }
        }
    }
}

@Composable
fun GeneralSettingsTab(
    title: String, onTitleChange: (String) -> Unit,
    subtitle: String, onSubtitleChange: (String) -> Unit,
    address: String, onAddressChange: (String) -> Unit,
    gst: String, onGstChange: (String) -> Unit,
    pin: String, onPinChange: (String) -> Unit,
    activeOperator: String, onActiveOperatorChange: (String) -> Unit,
    operators: List<String>,
    onSave: () -> Unit
) {
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Company Details\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                OutlinedTextField(
                    value = title, onValueChange = onTitleChange,
                    label = { Text(\"Company Title\") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                
                OutlinedTextField(
                    value = subtitle, onValueChange = onSubtitleChange,
                    label = { Text(\"Subtitle\") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                
                OutlinedTextField(
                    value = address, onValueChange = onAddressChange,
                    label = { Text(\"Address\") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                
                OutlinedTextField(
                    value = gst, onValueChange = onGstChange,
                    label = { Text(\"GSTIN\") },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Security\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                OutlinedTextField(
                    value = pin, onValueChange = onPinChange,
                    label = { Text(\"PIN (4 digits)\") },
                    modifier = Modifier.fillMaxWidth(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(12.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(text = \"Active Operator\", fontSize = 16.sp)
                    androidx.compose.material3.ExposedDropdownMenuBox() {
                        var expanded by remember { mutableStateOf(false) }
                        OutlinedTextField(
                            value = activeOperator, onValueChange = onActiveOperatorChange,
                            label = { Text(\"Operator\") },
                            modifier = Modifier.fillMaxWidth(),
                            trailingIcon = {
                                Icon(
                                    if (expanded) androidx.compose.material.icons.filled.KeyboardArrowUp else androidx.compose.material.icons.filled.KeyboardArrowDown,
                                    contentDescription = \"\"
                                )
                            },
                            readOnly = true
                        )
                        androidx.compose.material3.DropdownMenu(
                            expanded = expanded,
                            onDismissRequest = { expanded = false }
                        ) {
                            operators.forEach { op ->
                                androidx.compose.material3.DropdownMenuItem(
                                    text = { Text(op) },
                                    onClick = { onActiveOperatorChange(op); expanded = false }
                                )
                            }
                        }
                    }
                }
            }
        }
        
        PrimaryButton(text = \"Save Settings\", onClick = onSave, icon = androidx.compose.material.icons.filled.Save)
    }
}

@Composable
fun OperatorsTab(
    operators: List<String>,
    onAddOperator: (String) -> Unit,
    onRemoveOperator: (String) -> Unit
) {
    var newOperator by remember { mutableStateOf(\"\") }
    
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Add Operator\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = newOperator, onValueChange = { newOperator = it },
                        label = { Text(\"Operator Name\") },
                        modifier = Modifier.fillMaxWidth().weight(1f)
                    )
                    PrimaryButton(
                        text = \"Add\",
                        onClick = {
                            if (newOperator.isNotBlank()) {
                                onAddOperator(newOperator.trim())
                                newOperator = \"\"
                            }
                        },
                        icon = Add
                    )
                }
            }
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Operators\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                operators.forEach { op ->
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = op, fontSize = 16.sp)
                        androidx.compose.material3.IconButton(onClick = { onRemoveOperator(op) }) {
                            Icon(Delete, contentDescription = \"Remove\", tint = DharamKaantaColors.ErrorRed)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun MaterialsTab(
    materials: List<String>,
    onAddMaterial: (String) -> Unit,
    onRemoveMaterial: (String) -> Unit
) {
    var newMaterial by remember { mutableStateOf(\"\") }
    
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Add Material\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = newMaterial, onValueChange = { newMaterial = it },
                        label = { Text(\"Material Name\") },
                        modifier = Modifier.fillMaxWidth().weight(1f)
                    )
                    PrimaryButton(
                        text = \"Add\",
                        onClick = {
                            if (newMaterial.isNotBlank()) {
                                onAddMaterial(newMaterial.trim())
                                newMaterial = \"\"
                            }
                        },
                        icon = Add
                    )
                }
            }
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Materials\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                materials.forEach { mat ->
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = mat, fontSize = 16.sp)
                        androidx.compose.material3.IconButton(onClick = { onRemoveMaterial(mat) }) {
                            Icon(Delete, contentDescription = \"Remove\", tint = DharamKaantaColors.ErrorRed)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PartiesTab(
    parties: List<String>,
    onAddParty: (String) -> Unit,
    onRemoveParty: (String) -> Unit
) {
    var newParty by remember { mutableStateOf(\"\") }
    
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Add Party\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = newParty, onValueChange = { newParty = it },
                        label = { Text(\"Party Name\") },
                        modifier = Modifier.fillMaxWidth().weight(1f)
                    )
                    PrimaryButton(
                        text = \"Add\",
                        onClick = {
                            if (newParty.isNotBlank()) {
                                onAddParty(newParty.trim())
                                newParty = \"\"
                            }
                        },
                        icon = Add
                    )
                }
            }
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Parties\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                parties.forEach { party ->
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = party, fontSize = 16.sp)
                        androidx.compose.material3.IconButton(onClick = { onRemoveParty(party) }) {
                            Icon(Delete, contentDescription = \"Remove\", tint = DharamKaantaColors.ErrorRed)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun VehiclesTab(
    vehicles: List<String>,
    onAddVehicle: (String) -> Unit,
    onRemoveVehicle: (String) -> Unit
) {
    var newVehicle by remember { mutableStateOf(\"\") }
    
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Add Vehicle\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = newVehicle, onValueChange = { newVehicle = it },
                        label = { Text(\"Vehicle Number\") },
                        modifier = Modifier.fillMaxWidth().weight(1f)
                    )
                    PrimaryButton(
                        text = \"Add\",
                        onClick = {
                            if (newVehicle.isNotBlank()) {
                                onAddVehicle(newVehicle.trim())
                                newVehicle = \"\"
                            }
                        },
                        icon = Add
                    )
                }
            }
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Vehicles\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                vehicles.forEach { vehicle ->
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = vehicle, fontSize = 16.sp)
                        androidx.compose.material3.IconButton(onClick = { onRemoveVehicle(vehicle) }) {
                            Icon(Delete, contentDescription = \"Remove\", tint = DharamKaantaColors.ErrorRed)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun UsersTab(
    users: List<User>,
    onAddUser: (String, String, String) -> Unit,
    onUpdateUser: (User) -> Unit,
    onDeleteUser: (String) -> Unit
) {
    var newUserName by remember { mutableStateOf(\"\") }
    var newUserRole by remember { mutableStateOf(\"operator\") }
    var newUserPin by remember { mutableStateOf(\"\") }
    var editingUser: User? by remember { mutableStateOf(null) }
    
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = editingUser?.let { \"Edit User\" } ?: \"Add User\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                OutlinedTextField(
                    value = newUserName, onValueChange = { newUserName = it },
                    label = { Text(\"User Name\") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = newUserRole, onValueChange = { newUserRole = it },
                        label = { Text(\"Role\") },
                        modifier = Modifier.fillMaxWidth().weight(1f),
                        readOnly = true
                    )
                    // Role dropdown would go here
                }
                Spacer(modifier = Modifier.height(12.dp))
                
                OutlinedTextField(
                    value = newUserPin, onValueChange = { newUserPin = it },
                    label = { Text(\"PIN (optional)\") },
                    modifier = Modifier.fillMaxWidth(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(16.dp))
                
                PrimaryButton(
                    text = editingUser != null ? \"Update\" : \"Add User\",
                    onClick = {
                        if (newUserName.isNotBlank()) {
                            onAddUser(newUserName.trim(), newUserRole, newUserPin.trim())
                            newUserName = \"\"
                            newUserPin = \"\"
                            editingUser = null
                        }
                    },
                    icon = if (editingUser != null) Edit else Add
                )
            }
        }
        
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Users\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                users.forEach { user ->
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(text = user.name, fontSize = 16.sp, fontWeight = FontWeight.Medium)
                            Text(text = \"\ \\", fontSize = 12.sp, color = DharamKaantaColors.TextSecondary)
                        }
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            androidx.compose.material3.IconButton(onClick = { 
                                editingUser = user
                                newUserName = user.name
                                newUserRole = user.role
                                newUserPin = user.pin ?: \"\"
                            }) {
                                Icon(Edit, contentDescription = \"Edit\")
                            }
                            androidx.compose.material3.IconButton(onClick = { onDeleteUser(user.id) }) {
                                Icon(Delete, contentDescription = \"Delete\", tint = DharamKaantaColors.ErrorRed)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun SyncTab(
    onSyncUsers: () -> Unit,
    onTestSheets: () -> Unit,
    onSyncSheets: () -> Unit
) {
    androidx.compose.foundation.layout.Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            elevation = 2.dp
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.padding(16.dp)) {
                Text(text = \"Data Sync\", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                
                PrimaryButton(
                    text = \"Sync Users from Server\",
                    onClick = onSyncUsers,
                    icon = androidx.compose.material.icons.filled.CloudDownload
                )
                Spacer(modifier = Modifier.height(12.dp))
                
                Text(text = \"Google Sheets Integration\", fontSize = 16.sp, fontWeight = FontWeight.Medium, color = DharamKaantaColors.TextSecondary)
                Spacer(modifier = Modifier.height(8.dp))
                
                SecondaryButton(
                    text = \"Test Connection\",
                    onClick = onTestSheets
                )
                Spacer(modifier = Modifier.height(8.dp))
                
                PrimaryButton(
                    text = \"Sync to Google Sheets\",
                    onClick = onSyncSheets,
                    icon = androidx.compose.material.icons.filed.TableChart
                )
            }
        }
    }
}