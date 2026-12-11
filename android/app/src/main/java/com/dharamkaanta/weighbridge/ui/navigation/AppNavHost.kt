package com.dharamkaanta.weighbridge.ui.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.dharamkaanta.weighbridge.ui.screen.backup.BackupScreen
import com.dharamkaanta.weighbridge.ui.screen.dashboard.DashboardScreen
import com.dharamkaanta.weighbridge.ui.screen.pinlock.PinLockScreen
import com.dharamkaanta.weighbridge.ui.screen.reports.ReportsScreen
import com.dharamkaanta.weighbridge.ui.screen.search.SearchScreen
import com.dharamkaanta.weighbridge.ui.screen.settings.SettingsScreen
import com.dharamkaanta.weighbridge.ui.screen.working.WorkingScreen

@Composable
fun AppNavHost(
    onNavigateToWorking: () -> Unit,
    onNavigateToDashboard: () -> Unit,
    onNavigateToReports: () -> Unit,
    onNavigateToSearch: () -> Unit,
    onNavigateToSettings: () -> Unit,
    onNavigateToBackup: () -> Unit,
    onLogout: () -> Unit
) {
    val navController = rememberNavController()
    NavHost(navController, startDestination = \"dashboard\") {
        composable(\"dashboard\") {
            DashboardScreen(
                stats = com.dharamkaanta.weighbridge.data.model.DashboardStats(),
                recentEntries = emptyList(),
                onNewEntryClick = onNavigateToWorking,
                onViewAllClick = onNavigateToReports,
                onEntryClick = { }
            )
        }
        composable(\"working\") {
            WorkingScreen(
                settings = com.dharamkaanta.weighbridge.data.model.Settings(),
                onSave = { },
                onPrint = { },
                onClear = { },
                onTakePhoto = { _, _ -> }
            )
        }
        composable(\"reports\") {
            ReportsScreen(
                entries = emptyList(),
                settings = com.dharamkaanta.weighbridge.data.model.Settings(),
                onExport = { },
                onPrintSlip = { },
                onFilterClick = { }
            )
        }
        composable(\"search\") {
            SearchScreen(
                entries = emptyList(),
                onSearch = { },
                onFilterClick = { },
                onDateRangeClick = { },
                onEntryClick = { }
            )
        }
        composable(\"settings\") {
            SettingsScreen(
                settings = com.dharamkaanta.weighbridge.data.model.Settings(),
                users = emptyList(),
                onSettingsChange = { },
                onAddUser = { },
                onUpdateUser = { },
                onDeleteUser = { },
                onChangePin = { },
                onSyncUsers = { },
                onTestSheets = { },
                onSyncSheets = { }
            )
        }
        composable(\"backup\") {
            BackupScreen(
                entries = emptyList(),
                settings = com.dharamkaanta.weighbridge.data.model.Settings(),
                users = emptyList(),
                onExportBackup = { },
                onImportBackup = { },
                onSyncToCloud = { },
                onRestoreFromCloud = { },
                onClearAllData = { }
            )
        }
        composable(\"pinlock\") {
            PinLockScreen(
                correctPin = \"1234\",
                onUnlock = { },
                onError = { }
            )
        }
    }
}

sealed class Screen(val route: String, val title: String, val icon: androidx.compose.ui.graphics.vector.ImageVector) {
    object Dashboard : Screen(\"dashboard\", \"Dashboard\", androidx.compose.material.icons.filled.Dashboard)
    object Working : Screen(\"working\", \"New Entry\", androidx.compose.material.icons.filed.Add)
    object Reports : Screen(\"reports\", \"Reports\", androidx.compose.material.icons.filed.Assessment)
    object Search : Screen(\"search\", \"Search\", androidx.compose.material.icons.filled.Search)
    object Settings : Screen(\"settings\", \"Settings\", androidx.compose.material.icons.filled.Settings)
    object Backup : Screen(\"backup\", \"Backup\", androidx.compose.material.icons.filed.Backup)
}