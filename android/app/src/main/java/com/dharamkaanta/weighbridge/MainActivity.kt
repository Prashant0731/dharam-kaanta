package com.dharamkaanta.weighbridge

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldState
import androidx.compose.material3.DrawerValue
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.dharamkaanta.weighbridge.data.model.Entry
import com.dharamkaanta.weighbridge.data.model.Settings
import com.dharamkaanta.weighbridge.data.model.User
import com.dharamkaanta.weighbridge.data.model.DashboardStats
import com.dharamkaanta.weighbridge.data.repository.EntryRepository
import com.dharamkaanta.weighbridge.data.repository.SettingsRepository
import com.dharamkaanta.weighbridge.data.repository.UserRepository
import com.dharamkaanta.weighbridge.data.repository.SyncRepository
import com.dharamkaanta.weighbridge.ui.navigation.AppNavHost
import com.dharamkaanta.weighbridge.ui.navigation.Screen
import com.dharamkaanta.weighbridge.ui.screen.pinlock.PinLockScreen
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaColors
import com.dharamkaanta.weighbridge.ui.theme.DharamKaantaTheme
import com.dharamkaanta.weighbridge.util.DateUtils
import com.dharamkaanta.weighbridge.util.ToastUtils
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.collectAsStateWithLifecycle
import javax.inject.Inject
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    
    @Inject lateinit var entryRepository: EntryRepository
    @Inject lateinit var settingsRepository: SettingsRepository
    @Inject lateinit var userRepository: UserRepository
    @Inject lateinit var syncRepository: SyncRepository
    
    private val viewModel: MainViewModel by viewModels()
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            DharamKaantaTheme {
                MainScreen(
                    viewModel = viewModel,
                    onNavigateToWorking = { viewModel.navigateTo(Screen.Working) },
                    onNavigateToDashboard = { viewModel.navigateTo(Screen.Dashboard) },
                    onNavigateToReports = { viewModel.navigateTo(Screen.Reports) },
                    onNavigateToSearch = { viewModel.navigateTo(Screen.Search) },
                    onNavigateToSettings = { viewModel.navigateTo(Screen.Settings) },
                    onNavigateToBackup = { viewModel.navigateTo(Screen.Backup) },
                    onLogout = { viewModel.logout() }
                )
            }
        }
        
        // Initialize data
        initializeData()
    }
    
    private fun initializeData() {
        CoroutineScope(Dispatchers.IO).launch {
            // Load initial data
            entryRepository.getAllEntries().first()
            settingsRepository.getSettings().first()
            userRepository.getAllUsers().first()
            
            // Sync users from server
            syncRepository.syncUsers(object : SyncRepository.SyncCallback {
                override fun onSuccess(message: String) {
                    // Update UI
                }
                override fun onError(error: String) {
                    // Handle error
                }
            })
        }
    }
}

@Composable
fun MainScreen(
    viewModel: MainViewModel,
    onNavigateToWorking: () -> Unit,
    onNavigateToDashboard: () -> Unit,
    onNavigateToReports: () -> Unit,
    onNavigateToSearch: () -> Unit,
    onNavigateToSettings: () -> Unit,
    onNavigateToBackup: () -> Unit,
    onLogout: () -> Unit
) {
    val scaffoldState = rememberScaffoldState()
    val scope = rememberCoroutineScope()
    
    val settings by settingsRepository.getSettings().collectAsStateWithLifecycle()
    val entries by entryRepository.getAllEntries().collectAsStateWithLifecycle()
    val users by userRepository.getAllUsers().collectAsStateWithLifecycle()
    
    val stats = remember {
        mutableStateOf(DashboardStats())
    }
    
    val recentEntries = entries.take(10)
    
    val showPinLock = remember { mutableStateOf(settings.pin.isNotBlank()) }
    val isUnlocked = remember { mutableStateOf(false) }
    
    // Check PIN lock on first load
    androidx.compose.runtime.LaunchedEffect(Unit) {
        if (settings.pin.isNotBlank()) {
            showPinLock.value = true
        } else {
            isUnlocked.value = true
        }
    }
    
    if (showPinLock.value && !isUnlocked.value) {
        PinLockScreen(
            correctPin = settings.pin,
            onUnlock = { isUnlocked.value = true },
            onError = { ToastUtils.show(this@MainActivity, it) }
        )
    } else {
        Scaffold(
            scaffoldState = scaffoldState,
            topBar = {
                androidx.compose.material3.TopAppBar(
                    title = { 
                        Text(
                            text = viewModel.currentScreen.title,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    },
                    navigationIcon = {
                        androidx.compose.material3.IconButton(onClick = { scope.launch { scaffoldState.drawerState.open() } }) {
                            androidx.compose.material.icons.filled.Menu
                        }
                    },
                    actions = {
                        androidx.compose.material3.IconButton(onClick = onLogout) {
                            androidx.compose.material.icons.filled.Logout
                        }
                    },
                    colors = androidx.compose.material3.TopAppBarDefaults.topAppBarColors(
                        containerColor = DharamKaantaColors.PrimaryBlue
                    )
                )
            },
            drawerContent = {
                NavigationDrawer(
                    currentScreen = viewModel.currentScreen,
                    onScreenClick = { screen ->
                        scope.launch { scaffoldState.drawerState.close() }
                        viewModel.navigateTo(screen)
                    }
                )
            },
            drawerGesturesEnabled = true
        ) { innerPadding ->
            Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                AppNavHost(
                    onNavigateToWorking = onNavigateToWorking,
                    onNavigateToDashboard = onNavigateToDashboard,
                    onNavigateToReports = onNavigateToReports,
                    onNavigateToSearch = onNavigateToSearch,
                    onNavigateToSettings = onNavigateToSettings,
                    onNavigateToBackup = onNavigateToBackup,
                    onLogout = onLogout
                )
            }
        }
    }
}

@Composable
fun NavigationDrawer(
    currentScreen: Screen,
    onScreenClick: (Screen) -> Unit
) {
    androidx.compose.material3.NavigationDrawer(
        modifier = Modifier.width(280.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Header
            Column(
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = \"Dharam Kaanta\",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = DharamKaantaColors.PrimaryBlue
                )
                Text(
                    text = \"Weighbridge Management\",
                    fontSize = 14.sp,
                    color = DharamKaantaColors.TextSecondary
                )
            }
            
            // Navigation Items
            Screen.values().forEach { screen ->
                DrawerItem(
                    screen = screen,
                    isSelected = screen == currentScreen,
                    onClick = { onScreenClick(screen) }
                )
            }
        }
    }
}

@Composable
fun DrawerItem(
    screen: Screen,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    androidx.compose.material3.Text(
        text = screen.title,
        fontSize = 16.sp,
        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
        color = if (isSelected) DharamKaantaColors.PrimaryBlue else DharamKaantaColors.TextPrimary,
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .background(
                if (isSelected) DharamKaantaColors.PrimaryBlue.copy(alpha = 0.1f) else Color.Transparent,
                androidx.compose.foundation.shape.RoundedCornerShape(8.dp)
            )
            .fillMaxWidth()
            .wrapContentWidth(Alignment.Center)
    )
}

@Composable
fun DrawerItem(
    screen: Screen,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    androidx.compose.material3.Text(
        text = screen.title,
        fontSize = 16.sp,
        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
        color = if (isSelected) DharamKaantaColors.PrimaryBlue else DharamKaantaColors.TextPrimary,
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .background(
                if (isSelected) DharamKaantaColors.PrimaryBlue.copy(alpha = 0.1f) else Color.Transparent,
                androidx.compose.foundation.shape.RoundedCornerShape(8.dp)
            )
            .fillMaxWidth()
            .wrapContentWidth(Alignment.Center)
    )
}