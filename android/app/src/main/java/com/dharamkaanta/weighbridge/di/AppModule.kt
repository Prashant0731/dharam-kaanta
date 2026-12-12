package com.dharamkaanta.weighbridge.di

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

/**
 * Manual DI Container - Replaces Hilt modules
 * Use DharamKaantaApplication.get(context) to access repositories
 */
object AppModule {
    
    // Database
    fun provideDatabase(context: Context): AppDatabase = AppDatabase.getDatabase(context)
    fun provideEntryDao(database: AppDatabase) = database.entryDao()
    fun provideSettingsDao(database: AppDatabase) = database.settingsDao()
    fun provideUserDao(database: AppDatabase) = database.userDao()
    
    // Repositories
    fun provideEntryRepository(database: AppDatabase): EntryRepository = EntryRepositoryImpl(database)
    fun provideSettingsRepository(database: AppDatabase): SettingsRepository = SettingsRepositoryImpl(database)
    fun provideUserRepository(database: AppDatabase): UserRepository = UserRepositoryImpl(database)
    fun provideSyncRepository(
        apiClient: ApiClient,
        entryRepository: EntryRepository,
        userRepository: UserRepository,
        settingsRepository: SettingsRepository
    ): SyncRepository = SyncRepository(apiClient, entryRepository, userRepository, settingsRepository)
    
    // API
    fun provideApiService(): ApiService = ApiClient.createApiService()
    fun provideApiClient(context: Context): ApiClient = ApiClient(context)
    
    // Utils
    fun providePinUtils(context: Context): PinUtils = PinUtils(context)
    fun provideToastUtils(): ToastUtils = ToastUtils
}
