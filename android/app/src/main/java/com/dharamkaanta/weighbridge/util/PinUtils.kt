package com.dharamkaanta.weighbridge.util

import android.content.Context
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.PreferencesDataStore
import androidx.datastore.preferences.core.preferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.get
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PinUtils @Inject constructor(
    private val context: Context
) {
    private val dataStore: PreferencesDataStore = context.createDataStore(\"pin_prefs\")
    
    companion object {
        private const val KEY_PIN_LOCKED = \"pin_locked\"
        private const val KEY_FAILED_ATTEMPTS = \"failed_attempts\"
        private const val KEY_LAST_ATTEMPT_TIME = \"last_attempt_time\"
        private const val MAX_FAILED_ATTEMPTS = 5
        private const val LOCKOUT_DURATION_MS = 30 * 60 * 1000 // 30 minutes
    }
    
    private val pinLockedKey = preferencesKey<Boolean>(KEY_PIN_LOCKED)
    private val failedAttemptsKey = preferencesKey<Int>(KEY_FAILED_ATTEMPTS)
    private val lastAttemptTimeKey = preferencesKey<Long>(KEY_LAST_ATTEMPT_TIME)
    
    val isPinLocked: Flow<Boolean> = dataStore.data.map { it[pinLockedKey] ?: false }
    
    suspend fun setPinLocked(locked: Boolean) {
        dataStore.edit { it[pinLockedKey] = locked }
        if (!locked) {
            resetFailedAttempts()
        }
    }
    
    suspend fun verifyPin(inputPin: String, correctPin: String): Boolean {
        if (isLockedOut()) {
            return false
        }
        
        if (inputPin == correctPin) {
            resetFailedAttempts()
            return true
        } else {
            incrementFailedAttempts()
            return false
        }
    }
    
    private suspend fun incrementFailedAttempts() {
        dataStore.edit { prefs ->
            val attempts = (prefs[failedAttemptsKey] ?: 0) + 1
            prefs[failedAttemptsKey] = attempts
            prefs[lastAttemptTimeKey] = System.currentTimeMillis()
        }
    }
    
    private suspend fun resetFailedAttempts() {
        dataStore.edit { prefs ->
            prefs[failedAttemptsKey] = 0
            prefs[lastAttemptTimeKey] = 0L
        }
    }
    
    private fun isLockedOut(): Boolean {
        // This is a synchronous check - in real implementation, you'd want to use a flow
        // For simplicity, we'll check synchronously here
        try {
            val prefs = dataStore.data.first()
            val attempts = prefs[failedAttemptsKey] ?: 0
            val lastAttempt = prefs[lastAttemptTimeKey] ?: 0L
            
            if (attempts >= MAX_FAILED_ATTEMPTS) {
                val timeSinceLastAttempt = System.currentTimeMillis() - lastAttempt
                if (timeSinceLastAttempt < LOCKOUT_DURATION_MS) {
                    return true
                } else {
                    // Lockout expired, reset
                    return false
                }
            }
            return false
        } catch (e: Exception) {
            return false
        }
    }
    
    fun getRemainingLockoutTime(): Long {
        try {
            val prefs = dataStore.data.first()
            val lastAttempt = prefs[lastAttemptTimeKey] ?: 0L
            val elapsed = System.currentTimeMillis() - lastAttempt
            return maxOf(0, LOCKOUT_DURATION_MS - elapsed)
        } catch (e: Exception) {
            return 0
        }
    }
}