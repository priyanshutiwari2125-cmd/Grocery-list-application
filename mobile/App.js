import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StatusBar as RNStatusBar,
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GroceryProvider, useGrocery } from './src/context/GroceryContext';
import { COLORS } from './src/components/Theme';
import DashboardView from './src/components/DashboardView';
import ListView from './src/components/ListView';
import ShoppingView from './src/components/ShoppingView';
import SettingsView from './src/components/SettingsView';
import ToastNotification from './src/components/ToastNotification';
import { Feather } from '@expo/vector-icons';

function AppContent() {
  const { theme, activeView, setActiveView, items } = useGrocery();
  const colors = COLORS[theme] || COLORS.dark;

  const pendingCount = items.filter((item) => !item.completed).length;

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'list':
        return <ListView />;
      case 'shopping':
        return <ShoppingView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      {/* Brand Header */}
      <View style={[styles.brandHeader, { borderBottomColor: colors.border }]}>
        <Text style={styles.brandTitle}>🥦 FreshList</Text>
      </View>

      {/* Core Screen Content */}
      <View style={styles.mainContent}>
        {renderActiveView()}
      </View>

      {/* Floating Toast Layer */}
      <ToastNotification />

      {/* Custom Bottom Tab Navigation */}
      <View style={[styles.tabBar, { backgroundColor: colors.tabBar, borderTopColor: colors.tabBarBorder }]}>
        {/* Dashboard Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveView('dashboard')}
        >
          <Feather
            name="grid"
            size={20}
            color={activeView === 'dashboard' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeView === 'dashboard' ? colors.primary : colors.textSecondary }
            ]}
          >
            Dashboard
          </Text>
        </TouchableOpacity>

        {/* List Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveView('list')}
        >
          <View style={styles.iconBadgeWrapper}>
            <Feather
              name="list"
              size={20}
              color={activeView === 'list' ? colors.primary : colors.textSecondary}
            />
            {pendingCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeText}>{pendingCount}</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.tabText,
              { color: activeView === 'list' ? colors.primary : colors.textSecondary }
            ]}
          >
            My List
          </Text>
        </TouchableOpacity>

        {/* Shop Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveView('shopping')}
        >
          <View style={styles.iconBadgeWrapper}>
            <Feather
              name="check-square"
              size={20}
              color={activeView === 'shopping' ? colors.primary : colors.textSecondary}
            />
            {pendingCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeText}>{pendingCount}</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.tabText,
              { color: activeView === 'shopping' ? colors.primary : colors.textSecondary }
            ]}
          >
            Shop
          </Text>
        </TouchableOpacity>

        {/* Settings Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveView('settings')}
        >
          <Feather
            name="settings"
            size={20}
            color={activeView === 'settings' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeView === 'settings' ? colors.primary : colors.textSecondary }
            ]}
          >
            Settings
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <GroceryProvider>
      <AppContent />
    </GroceryProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0,
  },
  brandHeader: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#10b981', // Emerald 500
    letterSpacing: -0.5,
  },
  mainContent: {
    flex: 1,
  },
  tabBar: {
    height: Platform.OS === 'android' ? 104 : 76,
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'android' ? 44 : 20,
    paddingTop: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4,
  },
  iconBadgeWrapper: {
    position: 'relative',
    paddingHorizontal: 8,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -4,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2.5,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
