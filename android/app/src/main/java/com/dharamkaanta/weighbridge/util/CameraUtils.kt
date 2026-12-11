package com.dharamkaanta.weighbridge.util

import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import com.dharamkaanta.weighbridge.util.FileUtils.Companion.createImageFile
import java.io.File

class CameraUtils(private val activity: Activity) {
    
    private var currentPhotoFile: File? = null
    private var currentPhotoUri: Uri? = null
    private var onPhotoTaken: ((String) -> Unit)? = null
    
    private val cameraLauncher = activity.registerForActivityResult(
        ActivityResultContracts.TakePicture()
    ) { success ->
        if (success && currentPhotoFile != null) {
            // Convert to base64
            val base64 = FileUtils.fileToBase64(currentPhotoFile!!)
            onPhotoTaken?.invoke(base64)
        }
        currentPhotoFile = null
        currentPhotoUri = null
    }
    
    private val galleryLauncher = activity.registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri ->
        uri?.let {
            val base64 = FileUtils.uriToBase64(activity, it)
            onPhotoTaken?.invoke(base64)
        }
    }
    
    fun takePhoto(onResult: (String) -> Unit) {
        onPhotoTaken = onResult
        try {
            currentPhotoFile = createImageFile(activity)
            currentPhotoUri = FileUtils.getUriForFile(activity, currentPhotoFile!!)
            
            val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                putExtra(MediaStore.EXTRA_OUTPUT, currentPhotoUri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            }
            
            cameraLauncher.launch(intent)
        } catch (e: Exception) {
            e.printStackTrace()
            onResult(\"\")
        }
    }
    
    fun pickFromGallery(onResult: (String) -> Unit) {
        onPhotoTaken = onResult
        val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
            type = \"image/*\"
            addCategory(Intent.CATEGORY_OPENABLE)
        }
        galleryLauncher.launch(intent)
    }
}

object FileUtils {
    fun createImageFile(context: Context): File {
        val timeStamp = java.text.SimpleDateFormat(\"yyyyMMdd_HHmmss\", java.util.Locale.getDefault()).format(java.util.Date())
        val storageDir = context.getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES)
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
    
    fun fileToBase64(file: File): String {
        return try {
            val bytes = file.readBytes()
            android.util.Base64.encodeToString(bytes, android.util.Base64.DEFAULT)
        } catch (e: Exception) {
            e.printStackTrace()
            \"\"
        }
    }
    
    fun uriToBase64(context: Context, uri: Uri): String {
        return try {
            val inputStream = context.contentResolver.openInputStream(uri)
            val bytes = inputStream?.readBytes() ?: byteArrayOf()
            inputStream?.close()
            android.util.Base64.encodeToString(bytes, android.util.Base64.DEFAULT)
        } catch (e: Exception) {
            e.printStackTrace()
            \"\"
        }
    }
}