package com.dharamkaanta.weighbridge.ui.screen.search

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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.ui.component.CommonComponents.PrimaryButton
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filed.DateRange
import androidx.compose.foundation.layout.Spacer

@Composable
fun SearchScreen(
    entries: List<Entry>,
    onSearch: (String) -> Unit,
    onFilterClick: () -> Unit,
    onDateRangeClick: () -> Unit,
    onEntryClick: (Entry) -> Unit
) {
    var searchQuery by remember { mutableStateOf(\"\") }
    var isSearching by remember { mutableStateOf(false) }
    
    DharamKaantaTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Search Bar
            Card(
                modifier = Modifier.fillMaxWidth(),
                elevation = 2.dp
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = searchQuery,
                            onValueChange = { searchQuery = it },
                            label = { Text(\"Search...\") },
                            placeholder = { Text(\"Vehicle, Party, Invoice, Material\") },
                            modifier = Modifier
                                .fillMaxWidth()
                                .weight(1f),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                            singleLine = true,
                            trailingIcon = {
                                if (searchQuery.isNotBlank()) {
                                    IconButton(onClick = { searchQuery = \"\" }) {
                                        Icon(androidx.compose.material.icons.filled.Close, contentDescription = \"Clear\")
                                    }
                                } else {
                                    Icon(Search, contentDescription = \"Search\")
                                }
                            }
                        )
                        PrimaryButton(
                            text = \"Search\",
                            onClick = {
                                onSearch(searchQuery)
                                isSearching = true
                            },
                            enabled = searchQuery.isNotBlank() && !isSearching,
                            icon = Search
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        SecondaryButton(
                            text = \"Filter\",
                            onClick = onFilterClick,
                            icon = FilterList
                        )
                        SecondaryButton(
                            text = \"Date Range\",
                            onClick = onDateRangeClick,
                            icon = DateRange
                        )
                    }
                }
            }
            
            // Results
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
                            text = \"Search Results (\)\",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = DharamKaantaColors.TextPrimary
                        )
                    }
                    
                    if (entries.isEmpty() && searchQuery.isBlank()) {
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
                                    painterResource(\"ic_search\"),
                                    contentDescription = \"\",
                                    tint = DharamKaantaColors.TextSecondary,
                                    modifier = Modifier.size(48.dp)
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                Text(
                                    text = \"Search for entries\",
                                    fontSize = 16.sp,
                                    color = DharamKaantaColors.TextSecondary
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = \"Enter a search term above\",
                                    fontSize = 14.sp,
                                    color = DharamKaantaColors.TextSecondary
                                )
                            }
                        }
                    } else if (entries.isEmpty() && searchQuery.isNotBlank()) {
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
                                    painterResource(\"ic_search_off\"),
                                    contentDescription = \"\",
                                    tint = DharamKaantaColors.TextSecondary,
                                    modifier = Modifier.size(48.dp)
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                Text(
                                    text = \"No results found for '\'\",
                                    fontSize = 16.sp,
                                    color = DharamKaantaColors.TextSecondary
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = \"Try a different search term\",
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
                            items(entries) { entry ->
                                SearchResultItem(entry = entry, onClick = { onEntryClick(entry) })
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun SearchResultItem(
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
                Text(
                    text = \"Gross: \ Kg\",
                    fontSize = 12.sp,
                    color = DharamKaantaColors.TextSecondary
                )
                Text(
                    text = \"Tare: \ Kg\",
                    fontSize = 12.sp,
                    color = DharamKaantaColors.TextSecondary
                )
                Text(
                    text = entry.material,
                    fontSize = 12.sp,
                    color = DharamKaantaColors.TextSecondary
                )
            }
            
            Spacer(modifier = Modifier.height(4.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = entry.partyName.ifBlank { \"-\" },
                    fontSize = 12.sp,
                    color = DharamKaantaColors.TextSecondary
                )
                Text(
                    text = entry.operator,
                    fontSize = 12.sp,
                    color = DharamKaantaColors.TextSecondary
                )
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
            .height(40.dp),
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
                Icon(it, contentDescription = \"\", modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
            }
            Text(text = text, fontWeight = FontWeight.Medium, fontSize = 14.sp)
        }
    }
}

@Composable
fun IconButton(
    onClick: () -> Unit,
    content: @Composable () -> Unit
) {
    androidx.compose.material3.IconButton(onClick = onClick) {
        content()
    }
}