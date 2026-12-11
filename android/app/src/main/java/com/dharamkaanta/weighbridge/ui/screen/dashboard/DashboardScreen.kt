package com.dharamkaanta.weighbridge.ui.screen.dashboard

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
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsStateWithLifecycle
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
import com.dharamkaanta.weighbridge.data.model.DashboardStats
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.PrimaryButton
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.StatCard
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import com.dharamkaanta.weighbridge.util.DateUtils
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.DirectionsCar
import androidx.compose.material.icons.filled.Scale
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filed.List

@Composable
fun DashboardScreen(
    stats: DashboardStats,
    recentEntries: List<Entry>,
    onNewEntryClick: () -> Unit,
    onViewAllClick: () -> Unit,
    onEntryClick: (Entry) -> Unit
) {
    DharamKaantaTheme {
        Box(modifier = Modifier.fillMaxSize()) {
            Column(modifier = Modifier.fillMaxSize()) {
                // Stats Grid
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    StatCard(
                        title = \"Total Entries\",
                        value = stats.totalEntries.toString(),
                        icon = Assignment,
                        iconColor = DharamKaantaColors.PrimaryBlue
                    )
                    StatCard(
                        title = \"Today's Entries\",
                        value = stats.todayEntries.toString(),
                        icon = DirectionsCar,
                        iconColor = DharamKaantaColors.SuccessGreen
                    )
                }
                
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    StatCard(
                        title = \"Total Net Weight\",
                        value = \"\ T\",
                        icon = Scale,
                        iconColor = DharamKaantaColors.NetWeightColor
                    )
                    StatCard(
                        title = \"Today's Net Weight\",
                        value = \"\ T\",
                        icon = TrendingUp,
                        iconColor = DharamKaantaColors.WarningOrange
                    )
                }
                
                // Quick Actions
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
                                text = \"Quick Actions\",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = DharamKaantaColors.TextPrimary
                            )
                        }
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(16.dp))
                        
                        PrimaryButton(
                            text = \"New Weighbridge Entry\",
                            onClick = onNewEntryClick,
                            icon = Add
                        )
                    }
                }
                
                // Recent Entries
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
                                text = \"Recent Entries\",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = DharamKaantaColors.TextPrimary
                            )
                            Text(
                                text = \"View All\",
                                fontSize = 14.sp,
                                color = DharamKaantaColors.PrimaryBlue,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .wrapContentWidth(Alignment.End)
                                    .padding(end = 8.dp)
                            )
                        }
                        
                        if (recentEntries.isEmpty()) {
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
                                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(16.dp))
                                    Text(
                                        text = \"No entries yet\",
                                        fontSize = 16.sp,
                                        color = DharamKaantaColors.TextSecondary
                                    )
                                    androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                                    Text(
                                        text = \"Tap \"New Weighbridge Entry\" to get started\",
                                        fontSize = 14.sp,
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
                                items(recentEntries.take(10)) { entry ->
                                    EntryListItem(entry = entry, onClick = { onEntryClick(entry) })
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun EntryListItem(
    entry: Entry,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        elevation = 1.dp,
        onClick = onClick
    ) {
        androidx.compose.foundation.layout.Box(modifier = Modifier.padding(16.dp)) {
            Column {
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
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(4.dp))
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
                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(4.dp))
                        EntryTypeBadge(entryType = entry.entryExit)
                    }
                }
                
                androidx.compose.foundation.layout.Spacer(modifier = Modifier.height(8.dp))
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = \"Gross: \ Kg | Tare: \ Kg\",
                        fontSize = 12.sp,
                        color = DharamKaantaColors.TextSecondary
                    )
                    Text(
                        text = entry.material,
                        fontSize = 12.sp,
                        color = DharamKaantaColors.TextSecondary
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