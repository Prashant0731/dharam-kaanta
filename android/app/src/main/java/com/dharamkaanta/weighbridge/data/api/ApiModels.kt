package com.dharamkaanta.weighbridge.data.api

import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.data.model.Settings
import com.dharamkaanta.weighbridge.data.model.User
import com.dharamkaanta.weighbridge.data.model.DashboardStats
import com.google.gson.annotations.SerializedName
import kotlinx.serialization.Serializable

@Serializable
data class ApiEntry(
    @SerializedName("sno") val sno: String? = null,
    @SerializedName("id") val id: String? = null,
    @SerializedName("vehicle") val vehicle: String? = null,
    @SerializedName("tyre_type") val tyreType: String? = null,
    @SerializedName("gross") val gross: String? = null,
    @SerializedName("tare") val tare: String? = null,
    @SerializedName("net") val net: Double = 0.0,
    @SerializedName("createdAt") val createdAt: String? = null,
    @SerializedName("vehiclePhoto") val vehiclePhoto: String? = null,
    @SerializedName("grossPhoto") val grossPhoto: String? = null,
    @SerializedName("tarePhoto") val tarePhoto: String? = null,
    @SerializedName("partyName") val partyName: String? = null,
    @SerializedName("entryExit") val entryExit: String? = null,
    @SerializedName("remark") val remark: String? = null,
    @SerializedName("operator") val operator: String? = null,
    @SerializedName("invoiceNo") val invoiceNo: String? = null,
    @SerializedName("saved") val saved: Boolean = false,
    @SerializedName("updatedAt") val updatedAt: String? = null
)

@Serializable
data class ApiUser(
    @SerializedName("id") val id: String = "",
    @SerializedName("name") val name: String = "",
    @SerializedName("role") val role: String = "operator",
    @SerializedName("pin") val pin: String? = null
)

@Serializable
data class ApiSettings(
    @SerializedName("title") val title: String = "Dharam Kaanta",
    @SerializedName("subtitle") val subtitle: String = "Weighbridge Management System",
    @SerializedName("address") val address: String = "",
    @SerializedName("gst") val gst: String = "",
    @SerializedName("operators") val operators: List<String> = emptyList(),
    @SerializedName("activeOperator") val activeOperator: String = "Operator 1",
    @SerializedName("materials") val materials: List<String> = emptyList(),
    @SerializedName("parties") val parties: List<String> = emptyList(),
    @SerializedName("vehicles") val vehicles: List<String> = emptyList(),
    @SerializedName("pin") val pin: String = "1234",
    @SerializedName("seeded") val seeded: Boolean = false
)

@Serializable
data class ApiStats(
    @SerializedName("totalEntries") val totalEntries: Int = 0,
    @SerializedName("savedEntries") val savedEntries: Int = 0,
    @SerializedName("todayEntries") val todayEntries: Int = 0,
    @SerializedName("totalWeight") val totalWeight: Double = 0.0,
    @SerializedName("totalRevenue") val totalRevenue: Double = 0.0
)

@Serializable
data class ApiResponse<T>(
    val success: Boolean = true,
    val data: T? = null,
    val error: String? = null
)

@Serializable
data class SheetsStatus(
    @SerializedName("enabled") val enabled: Boolean = false,
    @SerializedName("spreadsheet_id") val spreadsheetId: String? = null,
    @SerializedName("sheet_name") val sheetName: String = ""
)

@Serializable
data class SheetsTestResponse(
    @SerializedName("success") val success: Boolean = false,
    @SerializedName("message") val message: String? = null,
    @SerializedName("error") val error: String? = null
)

@Serializable
data class SheetsSyncResponse(
    @SerializedName("success") val success: Boolean = false,
    @SerializedName("message") val message: String? = null,
    @SerializedName("error") val error: String? = null,
    @SerializedName("synced_count") val syncedCount: Int = 0
)

@Serializable
data class HealthResponse(
    @SerializedName("status") val status: String = "",
    @SerializedName("db_type") val dbType: String = ""
)