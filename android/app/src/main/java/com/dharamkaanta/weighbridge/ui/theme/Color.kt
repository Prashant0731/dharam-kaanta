package com.dharamkaanta.weighbridge.ui.theme

import androidx.compose.ui.graphics.Color

// Custom colors for the app
object DharamKaantaColors {
    // Primary brand colors
    val PrimaryBlue = Color(0xFF4D44DB)
    val PrimaryBlueLight = Color(0xFF6C63FF)
    val PrimaryBlueDark = Color(0xFF3A32C8)
    
    // Status colors
    val SuccessGreen = Color(0xFF10B981)
    val WarningOrange = Color(0xFFF59E0B)
    val ErrorRed = Color(0xFFEF4444)
    val InfoBlue = Color(0xFF3B82F6)
    
    // Weighbridge specific colors
    val GrossWeightColor = Color(0xFF3B82F6)  // Blue for gross
    val TareWeightColor = Color(0xFFF59E0B)   // Orange for tare
    val NetWeightColor = Color(0xFF10B981)    // Green for net
    
    // Surface colors
    val CardBackground = Color.White
    val CardBackgroundDark = Color(0xFF1E1E1E)
    val DividerColor = Color(0xFFE5E7EB)
    val DividerColorDark = Color(0xFF374151)
    
    // Text colors
    val TextPrimary = Color(0xFF111827)
    val TextSecondary = Color(0xFF6B7280)
    val TextOnPrimary = Color.White
    
    // Entry/Exit type colors
    val EntryGreen = Color(0xFF10B981)
    val ExitRed = Color(0xFFEF4444)
    val GrossOnlyBlue = Color(0xFF3B82F6)
    val TareOnlyOrange = Color(0xFFF59E0B)
}