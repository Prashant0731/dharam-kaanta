package com.dharamkaanta.weighbridge

import android.app.Application
import android.content.Context
import com.dharamkaanta.weighbridge.data.api.ApiClient
import com.dharamkaanta.weighbridge.data.api.ApiService
import com.dharamkaanta.weighbridge.data.database.AppDatabase
import com.dharamkaanta.weighbridge.data.repository.EntryRepository
import com.dharamkaanta.weighbridge.data.repository.EntryRepositoryImpl
import com.dharamkaanta.weighbridge.data.repository.SettingsRepository
import com.dharamkaanta.weighbridge.data.repository.SettingsRepositoryImpl
import com.dharamkaanta.weighbridge.data.repository.SyncRepository
import com.dharamkaanta.weighbridge.data.repository.UserRepository
import com.dharamkaanta.weighbridge.data.repository.UserRepositoryImpl
import com.dharamkaanta.weighbridge.util.PinUtils
import com.dharamkaanta.weighbridge.util.ToastUtils

class DharamKaantaApplication : Application() {
    
    // Manual DI Container
    private val appDatabase: AppDatabase by lazy { AppDatabase.getDatabase(this) }
    private val apiService: ApiService by lazy { ApiClient.createApiService() }
    private val apiClient: ApiClient by lazy { ApiClient(this) }
    private val pinUtils: PinUtils by lazy { PinUtils(this) }
    
    // Repositories
    val entryRepository: EntryRepository by lazy { EntryRepositoryImpl(appDatabase) }
    val settingsRepository: SettingsRepository by lazy { SettingsRepositoryImpl(appDatabase) }
    val userRepository: UserRepository by lazy { UserRepositoryImpl(appDatabase) }
    val syncRepository: SyncRepository by lazy { 
        SyncRepository(apiClient, entryRepository, userRepository, settingsRepository) 
    }
    val toastUtils: ToastUtils = ToastUtils
    
    companion object {
        @Suppress("UNUSED_PARAMETER")
        fun get(context: Context): DharamKaantaApplication = 
            context.applicationContext as DharamKaantaApplication
    }
}
