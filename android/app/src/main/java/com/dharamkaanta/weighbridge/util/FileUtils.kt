package com.dharamkaanta.weighbridge.util

import android.content.Context
import android.net.Uri
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object FileUtils {
    
    fun createImageFile(context: Context): File {
        val timeStamp = SimpleDateFormat(\"yyyyMMdd_HHmmss\", Locale.getDefault()).format(Date())
        val storageDir = context.getExternalFilesDir(Environment.DIRECTORY_PICTURES)
        return File.createTempFile(
            \"JPEG_\_\",
            \".jpg\",
            storageDir
        )
    }
    
    fun getUriForFile(context: Context, file: File): Uri {
        return FileProvider.getUriForFile(
            context,
            \"\.fileprovider\",
            file
        )
    }
    
    fun saveBase64ToFile(context: Context, base64: String, fileName: String): File? {
        try {
            val bytes = android.util.Base64.decode(base64, android.util.Base64.DEFAULT)
            val file = File(context.cacheDir, fileName)
            FileOutputStream(file).use { it.write(bytes) }
            return file
        } catch (e: Exception) {
            e.printStackTrace()
            return null
        }
    }
    
    fun getFileExtension(uri: Uri, context: Context): String {
        return context.contentResolver.getType(uri)?.let { mime ->
            when (mime) {
                \"image/jpeg\" -> \".jpg\"
                \"image/png\" -> \".png\"
                else -> \".jpg\"
            }
        } ?: \".jpg\"
    }
    
    fun copyFileToDownloads(context: Context, sourceFile: File, fileName: String): Boolean {
        try {
            val downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
            val destFile = File(downloadsDir, fileName)
            sourceFile.copyTo(destFile, overwrite = true)
            
            // Scan file so it appears in gallery
            val mediaScanIntent = android.content.Intent(android.content.Intent.ACTION_MEDIA_SCANNER_SCAN_FILE)
            mediaScanIntent.data = Uri.fromFile(destFile)
            context.sendBroadcast(mediaScanIntent)
            return true
        } catch (e: Exception) {
            e.printStackTrace()
            return false
        }
    }
}