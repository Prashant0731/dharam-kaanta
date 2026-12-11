package com.dharamkaanta.weighbridge.ui.component

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors

@Composable
fun DharamKaantaTopAppBar(
    title: String,
    onMenuClick: () -> Unit,
    onProfileClick: () -> Unit,
    onLogoutClick: () -> Unit,
    actions: @Composable RowScope.() -> Unit = {}
) {
    TopAppBar(
        title = { Text(text = title, fontWeight = FontWeight.Bold, color = DharamKaantaColors.TextOnPrimary) },
        navigationIcon = {
            IconButton(onClick = onMenuClick) {
                Icon(painterResource(\"ic_menu\"), contentDescription = \"Menu\")
            }
        },
        actions = {
            actions()
            IconButton(onClick = onProfileClick) {
                Icon(painterResource(\"ic_person\"), contentDescription = \"Profile\")
            }
            IconButton(onClick = onLogoutClick) {
                Icon(painterResource(\"ic_logout\"), contentDescription = \"Logout\")
            }
        },
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = DharamKaantaColors.PrimaryBlue,
            titleContentColor = DharamKaantaColors.TextOnPrimary
        ),
        modifier = Modifier.fillMaxWidth()
    )
}

@Composable
fun CustomCard(
    modifier: Modifier = Modifier,
    elevation: androidx.compose.ui.unit.Dp = 2.dp,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp)),
        elevation = androidx.compose.material3.CardDefaults.cardElevation(defaultElevation = elevation),
        onClick = onClick
    ) {
        content()
    }
}

@Composable
fun InfoRow(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
    labelColor: Color = DharamKaantaColors.TextSecondary,
    valueColor: Color = DharamKaantaColors.TextPrimary,
    valueFontWeight: FontWeight = FontWeight.Normal
) {
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(text = label, color = labelColor, fontSize = 14.sp)
        Text(text = value, color = valueColor, fontWeight = valueFontWeight, fontSize = 14.sp)
    }
}

@Composable
fun StatCard(
    title: String,
    value: String,
    icon: ImageVector,
    iconColor: Color,
    modifier: Modifier = Modifier
) {
    CustomCard(modifier = modifier.padding(8.dp).weight(1f)) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(icon, contentDescription = \"\", tint = iconColor, modifier = Modifier.size(32.dp))
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
            Text(text = value, fontWeight = FontWeight.Bold, fontSize = 20.sp, color = DharamKaantaColors.TextPrimary)
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(4.dp))
            Text(text = title, fontSize = 12.sp, color = DharamKaantaColors.TextSecondary)
        }
    }
}

@Composable
fun PhotoCard(
    label: String,
    imageBase64: String?,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    CustomCard(modifier = modifier.padding(8.dp).weight(1f)) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(12.dp)
        ) {
            Text(text = label, fontWeight = FontWeight.Medium, fontSize = 12.sp, color = DharamKaantaColors.TextSecondary)
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp)
                    .background(DharamKaantaColors.surfaceVariant)
                    .clip(RoundedCornerShape(8.dp))
            ) {
                imageBase64?.let { base64 ->
                    androidx.compose.ui.graphics.ImageBitmap.imageResource(b -> b).also { bitmap ->
                        // Would need Coil or similar to load base64
                    }
                    // Placeholder for actual image loading
                    androidx.compose.foundation.layout.Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        androidx.compose.material3.Icon(
                            painterResource(\"ic_image\"),
                            contentDescription = \"\",
                            tint = DharamKaantaColors.TextSecondary,
                            modifier = Modifier.size(48.dp)
                        )
                    }
                } ?: androidx.compose.foundation.layout.Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    androidx.compose.material3.Icon(
                        painterResource(\"ic_add_photo\"),
                        contentDescription = \"\",
                        tint = DharamKaantaColors.TextSecondary,
                        modifier = Modifier.size(48.dp)
                    )
                }
            }
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
            androidx.compose.material3.Text(
                text = if (imageBase64 != null) \"Photo captured\" : \"Tap to capture\",
                fontSize = 12.sp,
                color = DharamKaantaColors.TextSecondary
            )
        }
    }
}

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: ImageVector? = null
) {
    Button(
        onClick = onClick,
        modifier = modifier.fillMaxWidth().height(48.dp),
        enabled = enabled,
        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = DharamKaantaColors.PrimaryBlue,
            contentColor = DharamKaantaColors.TextOnPrimary
        )
    ) {
        if (icon != null) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(icon, contentDescription = \"\", modifier = Modifier.size(20.dp))
                androidx.compose.foundation.layout.Spacer(modifier = Modifier.width(8.dp))
                Text(text = text, fontWeight = FontWeight.Bold, fontSize = 16.sp)
            }
        } else {
            Text(text = text, fontWeight = FontWeight.Bold, fontSize = 16.sp, modifier = Modifier.fillMaxWidth())
        }
    }
}

@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    Button(
        onClick = onClick,
        modifier = modifier.fillMaxWidth().height(48.dp),
        enabled = enabled,
        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = DharamKaantaColors.PrimaryBlueLight.copy(alpha = 0.1f),
            contentColor = DharamKaantaColors.PrimaryBlue
        )
    ) {
        Text(text = text, fontWeight = FontWeight.Medium, fontSize = 16.sp, modifier = Modifier.fillMaxWidth())
    }
}

@Composable
fun DangerButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    Button(
        onClick = onClick,
        modifier = modifier.fillMaxWidth().height(48.dp),
        enabled = enabled,
        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = DharamKaantaColors.ErrorRed,
            contentColor = DharamKaantaColors.TextOnPrimary
        )
    ) {
        Text(text = text, fontWeight = FontWeight.Bold, fontSize = 16.sp, modifier = Modifier.fillMaxWidth())
    }
}