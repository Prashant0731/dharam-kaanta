package com.dharamkaanta.weighbridge.data.api

import android.content.Context
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.data.model.Photos
import com.dharamkaanta.weighbridge.data.model.Settings
import com.dharamkaanta.weighbridge.data.model.User
import com.google.gson.Gson
import com.google.gson.GsonBuilder
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ApiClient @Inject constructor(@Suppress("UNUSED_PARAMETER") context: Context) {
    private val gson = GsonBuilder()
        .setLenient()
        .create()
    
    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BODY
    }
    
    private val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(loggingInterceptor)
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(30, TimeUnit.SECONDS)
        .build()
    
    private val retrofit = Retrofit.Builder()
        .baseUrl(ApiService.BASE_URL)
        .client(okHttpClient)
        .addConverterFactory(GsonConverterFactory.create(gson))
        .build()
    
    val apiService: ApiService = retrofit.create(ApiService::class.java)
    
    // Transform functions
    fun transformApiEntryToEntry(apiEntry: ApiEntry): Entry {
        val date = apiEntry.createdAt?.let {
            try {
                java.time.LocalDateTime.parse(it.replace(" ", "T")).toLocalDate().toString()
            } catch (e: Exception) {
                java.time.LocalDate.now().toString()
            }
        } ?: java.time.LocalDate.now().toString()
        
        val time = apiEntry.createdAt?.let {
            try {
                java.time.LocalDateTime.parse(it.replace(" ", "T")).toLocalTime().format(java.time.format.DateTimeFormatter.ofPattern("HH:mm"))
            } catch (e: Exception) {
                java.time.LocalTime.now().format(java.time.format.DateTimeFormatter.ofPattern("HH:mm"))
            }
        } ?: java.time.LocalTime.now().format(java.time.format.DateTimeFormatter.ofPattern("HH:mm"))
        
        return Entry(
            id = apiEntry.sno?.toLong() ?: System.currentTimeMillis(),
            invoiceNo = apiEntry.invoiceNo ?: apiEntry.id ?: "",
            date = date,
            time = time,
            vehicleNo = apiEntry.vehicle ?: "",
            partyName = apiEntry.partyName ?: "",
            material = apiEntry.tyreType ?: "Radial",
            gross = apiEntry.gross?.toDouble() ?: 0.0,
            tare = apiEntry.tare?.toDouble() ?: 0.0,
            net = apiEntry.net,
            entryExit = apiEntry.entryExit ?: "Entry",
            remark = apiEntry.remark ?: "",
            operator = apiEntry.operator ?: "",
            photos = Photos(
                vehicle = apiEntry.vehiclePhoto ?: "",
                gross = apiEntry.grossPhoto ?: "",
                tare = apiEntry.tarePhoto ?: ""
            ),
            synced = true
        )
    }
    
    fun transformEntryToApiEntry(entry: Entry): ApiEntry {
        return ApiEntry(
            sno = entry.id.toString(),
            id = entry.invoiceNo,
            vehicle = entry.vehicleNo,
            tare = entry.tare.toString(),
            gross = entry.gross.toString(),
            tyre_type = entry.material,
            vehiclePhoto = entry.photos.vehicle,
            grossPhoto = entry.photos.gross,
            tarePhoto = entry.photos.tare,
            partyName = entry.partyName,
            entryExit = entry.entryExit,
            remark = entry.remark,
            operator = entry.operator,
            invoiceNo = entry.invoiceNo
        )
    }
    
    fun transformApiUserToUser(apiUser: ApiUser): User {
        return User(
            id = apiUser.id,
            name = apiUser.name,
            role = apiUser.role,
            pin = apiUser.pin
        )
    }
    
    fun transformUserToApiUser(user: User): ApiUser {
        return ApiUser(
            id = user.id,
            name = user.name,
            role = user.role,
            pin = user.pin
        )
    }
}