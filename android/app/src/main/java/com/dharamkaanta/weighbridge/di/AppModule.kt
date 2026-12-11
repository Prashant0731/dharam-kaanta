package com.dharamkaanta.weighbridge.di

import android.content.Context
import androidx.room.Room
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
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {
    
    @Provides
    @Singleton
    fun provideDatabase(@Suppress(\"UNUSED_PARAMETER\") context: Context): AppDatabase {
        return AppDatabase.getDatabase(context)
    }
    
    @Provides
    @Singleton
    fun provideEntryDao(database: AppDatabase) = database.entryDao()
    
    @Provides
    @Singleton
    fun provideSettingsDao(database: AppDatabase) = database.settingsDao()
    
    @Provides
    @Singleton
    fun provideUserDao(database: AppDatabase) = database.userDao()
}

@Module
@InstallIn(SingletonComponent::class)
object RepositoryModule {
    
    @Provides
    @Singleton
    fun provideEntryRepository(
        database: AppDatabase
    ): EntryRepository {
        return EntryRepositoryImpl(database)
    }
    
    @Provides
    @Singleton
    fun provideSettingsRepository(
        database: AppDatabase
    ): SettingsRepository {
        return SettingsRepositoryImpl(database)
    }
    
    @Provides
    @Singleton
    fun provideUserRepository(
        database: AppDatabase
    ): UserRepository {
        return UserRepositoryImpl(database)
    }
    
    @Provides
    @Singleton
    fun provideSyncRepository(
        apiClient: ApiClient,
        entryRepository: EntryRepository,
        userRepository: UserRepository,
        settingsRepository: SettingsRepository
    ): SyncRepository {
        return SyncRepository(apiClient, entryRepository, userRepository, settingsRepository)
    }
}

@Module
@InstallIn(SingletonComponent::class)
object ApiModule {
    
    @Provides
    @Singleton
    fun provideApiService(): ApiService {
        return ApiClient.createApiService()
    }
    
    @Provides
    @Singleton
    fun provideApiClient(@Suppress(\"UNUSED_PARAMETER\") context: Context): ApiClient {
        return ApiClient(context)
    }
}

@Module
@InstallIn(SingletonComponent::class)
object UtilModule {
    
    @Provides
    @Singleton
    fun providePinUtils(@Suppress(\"UNUSED_PARAMETER\") context: Context): PinUtils {
        return PinUtils(context)
    }
    
    @Provides
    @Singleton
    fun provideToastUtils(): ToastUtils {
        return ToastUtils
    }
}