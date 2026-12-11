package com.dharamkaanta.weighbridge.ui.screen.pinlock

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
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dharamkaanta.weighbridge.ui.component.PrimaryButton
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme

@Composable
fun PinLockScreen(
    correctPin: String,
    onUnlock: () -> Unit,
    onError: (String) -> Unit
) {
    var pin by remember { mutableStateOf(\"\") }
    var error by remember { mutableStateOf<String?>(null) }
    var showPin by remember { mutableStateOf(false) }
    
    val pinDots = pin.padEnd(4, '•')
    
    DharamKaantaTheme {
        Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                elevation = 8.dp
            ) {
                Column(
                    modifier = Modifier.padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    // App icon/title
                    Text(
                        text = \"🔒 Dharam Kaanta\",
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Bold,
                        color = DharamKaantaColors.PrimaryBlue
                    )
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = \"Weighbridge Management System\",
                        fontSize = 14.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = \"Enter PIN to unlock\",
                        fontSize = 16.sp,
                        color = DharamKaantaColors.TextPrimary
                    )
                    
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(32.dp))
                    
                    // PIN dots display
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        (0..3).forEach { index ->
                            Box(
                                modifier = Modifier
                                    .size(56.dp)
                                    .background(
                                        if (index < pin.length) DharamKaantaColors.PrimaryBlue 
                                        else DharamKaantaColors.DividerColor,
                                        RoundedCornerShape(12.dp)
                                    )
                                    .align(Alignment.Center)
                            ) {
                                Text(
                                    text = if (index < pin.length) (if (showPin) pin[index].toString() else \"•\") else \"\",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (index < pin.length) Color.White else Color.Transparent,
                                    textAlign = androidx.compose.ui.text.TextAlign.Center,
                                    modifier = Modifier.fillMaxSize().wrapContentSize(Alignment.Center)
                                )
                            }
                        }
                    }
                    
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                    
                    // Show/hide PIN toggle
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.End
                    ) {
                        Text(
                            text = if (showPin) \"Hide\" : \"Show\",
                            fontSize = 12.sp,
                            color = DharamKaantaColors.PrimaryBlue,
                            modifier = Modifier
                                .fillMaxWidth()
                                .wrapContentWidth(Alignment.End)
                                .padding(end = 8.dp)
                        )
                    }
                    
                    error?.let { errorMsg ->
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = errorMsg,
                            fontSize = 12.sp,
                            color = DharamKaantaColors.ErrorRed
                        )
                    }
                    
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(24.dp))
                    
                    // Number pad
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            NumberKey(\"1\") { pin = pin + \"1\" }
                            NumberKey(\"2\") { pin = pin + \"2\" }
                            NumberKey(\"3\") { pin = pin + \"3\" }
                        }
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            NumberKey(\"4\") { pin = pin + \"4\" }
                            NumberKey(\"5\") { pin = pin + \"5\" }
                            NumberKey(\"6\") { pin = pin + \"6\" }
                        }
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            NumberKey(\"7\") { pin = pin + \"7\" }
                            NumberKey(\"8\") { pin = pin + \"8\" }
                            NumberKey(\"9\") { pin = pin + \"9\" }
                        }
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            // Empty space
                            Box(modifier = Modifier.size(64.dp))
                            NumberKey(\"0\") { pin = pin + \"0\" }
                            // Backspace
                            NumberKey(\"⌫\", isBackspace = true) { 
                                if (pin.isNotEmpty()) {
                                    pin = pin.substring(0, pin.length - 1)
                                }
                            }
                        }
                    }
                    
                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(24.dp))
                    
                    PrimaryButton(
                        text = \"Unlock\",
                        onClick = {
                            if (pin.length == 4) {
                                if (pin == correctPin) {
                                    onUnlock()
                                } else {
                                    error = \"Incorrect PIN. Try again.\"
                                    pin = \"\"
                                }
                            } else {
                                error = \"Please enter 4-digit PIN\"
                            }
                        },
                        icon = androidx.compose.material.icons.filled.LockOpen
                    )
                }
            }
        }
    }
}

@Composable
fun NumberKey(
    label: String,
    onClick: () -> Unit,
    isBackspace: Boolean = false
) {
    Button(
        onClick = onClick,
        modifier = Modifier.size(64.dp),
        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = DharamKaantaColors.surfaceVariant,
            contentColor = DharamKaantaColors.TextPrimary
        ),
        shape = RoundedCornerShape(12.dp)
    ) {
        Text(
            text = label,
            fontSize = if (isBackspace) 20.sp else 24.sp,
            fontWeight = FontWeight.Bold,
            color = DharamKaantaColors.TextPrimary
        )
    }
}