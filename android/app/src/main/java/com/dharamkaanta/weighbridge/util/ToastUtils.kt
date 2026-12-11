package com.dharamkaanta.weighbridge.util

import android.content.Context
import android.widget.Toast
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue

object ToastUtils {
    fun show(context: Context, message: String, duration: Int = Toast.LENGTH_SHORT) {
        Toast.makeText(context, message, duration).show()
    }
    
    fun showLong(context: Context, message: String) {
        show(context, message, Toast.LENGTH_LONG)
    }
}

@Composable
fun rememberToastState(): ToastState {
    return remember { ToastState() }
}

class ToastState {
    private var _message: String? = null
    private var _type: ToastType = ToastType.INFO
    private var _show: Boolean = false
    
    var message: String? get() = _message private set(value) { _message = value }
    var type: ToastType get() = _type private set(value) { _type = value }
    var show: Boolean get() = _show private set(value) { _show = value }
    
    fun show(message: String, type: ToastType = ToastType.INFO) {
        this.message = message
        this.type = type
        this.show = true
    }
    
    fun dismiss() {
        this.show = false
        this.message = null
    }
}

enum class ToastType {
    SUCCESS, ERROR, WARNING, INFO
}