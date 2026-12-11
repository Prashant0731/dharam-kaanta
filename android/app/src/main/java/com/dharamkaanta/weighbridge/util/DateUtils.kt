package com.dharamkaanta.weighbridge.util

import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.util.Locale

object DateUtils {
    private val dateFormatter = DateTimeFormatter.ofPattern(\"yyyy-MM-dd\")
    private val displayDateFormatter = DateTimeFormatter.ofPattern(\"dd MMM yyyy\", Locale.getDefault())
    private val timeFormatter = DateTimeFormatter.ofPattern(\"HH:mm\")
    private val displayTimeFormatter = DateTimeFormatter.ofPattern(\"hh:mm a\", Locale.getDefault())
    
    fun today(): String = LocalDate.now().format(dateFormatter)
    
    fun now(): String = LocalTime.now().format(timeFormatter)
    
    fun formatDate(date: String): String {
        try {
            return LocalDate.parse(date, dateFormatter).format(displayDateFormatter)
        } catch (e: Exception) {
            return date
        }
    }
    
    fun formatTime(time: String): String {
        try {
            return LocalTime.parse(time, timeFormatter).format(displayTimeFormatter)
        } catch (e: Exception) {
            return time
        }
    }
    
    fun formatDateTime(date: String, time: String): String {
        return \"\ \\"
    }
    
    fun isToday(date: String): Boolean = date == today()
}