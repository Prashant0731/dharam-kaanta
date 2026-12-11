# ProGuard rules for Dharam Kaanta

# Keep Hilt generated classes
-keep class dagger.hilt.** { *; }
-keep class com.dharamkaanta.weighbridge.** { *; }

# Keep Room database classes
-keep class androidx.room.** { *; }
-keep class com.dharamkaanta.weighbridge.data.database.** { *; }
-keep class com.dharamkaanta.weighbridge.data.model.** { *; }

# Keep Retrofit/Gson classes
-keep class com.squareup.retrofit2.** { *; }
-keep class com.google.gson.** { *; }
-keep class com.dharamkaanta.weighbridge.data.api.** { *; }

# Keep Kotlin coroutines
-keep class kotlinx.coroutines.** { *; }

# Keep Coil image loading
-keep class coil.** { *; }

# Keep DataStore
-keep class androidx.datastore.** { *; }

# Keep Biometric
-keep class androidx.biometric.** { *; }

# Keep Apache POI (Excel export)
-keep class org.apache.poi.** { *; }

# Keep iText (PDF export)
-keep class com.itextpdf.** { *; }

# Keep Kotlinx serialization
-keep class kotlinx.serialization.** { *; }

# Keep ViewModel
-keep class androidx.lifecycle.ViewModel { *; }
-keep class androidx.lifecycle.ViewModelProvider { *; }

# Keep Navigation
-keep class androidx.navigation.** { *; }

# Keep Material3
-keep class androidx.compose.material3.** { *; }

# Keep Room generated implementations
-keep class * extends androidx.room.RoomDatabase { *; }
-keep class * implements androidx.room.RoomDatabase { *; }

# Suppress warnings for unused classes
-dontwarn dagger.hilt.**
-dontwarn kotlinx.coroutines.**
-dontwarn coil.**
-dontwarn androidx.datastore.**
-dontwarn androidx.biometric.**
-dontwarn org.apache.poi.**
-dontwarn com.itextpdf.**
-dontwarn kotlinx.serialization.**