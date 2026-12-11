package com.dharamkaanta.weighbridge

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.dharamkaanta.weighbridge.ui.navigation.Screen
import kotlinx.coroutines.launch
import javax.inject.Inject
import dagger.hilt.android.lifecycle.HiltViewModel

@HiltViewModel
class MainViewModel @Inject constructor() : ViewModel() {
    
    private var _currentScreen = androidx.lifecycle.MutableLiveData<Screen>(Screen.Dashboard)
    val currentScreen: Screen
        get() = _currentScreen.value ?: Screen.Dashboard
    
    fun navigateTo(screen: Screen) {
        _currentScreen.value = screen
    }
    
    fun logout() {
        // Handle logout - lock the app
        _currentScreen.value = Screen.Dashboard
    }
}