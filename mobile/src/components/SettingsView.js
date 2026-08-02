import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useGrocery } from '../context/GroceryContext';
import { Feather } from '@expo/vector-icons';
import { COLORS } from './Theme';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export default function SettingsView() {
  const {
    budget,
    setBudget,
    theme,
    toggleTheme,
    items,
    addToast
  } = useGrocery();

  const colors = COLORS[theme] || COLORS.dark;

  const [inputBudget, setInputBudget] = useState(budget.toString());

  useEffect(() => {
    setInputBudget(budget.toString());
  }, [budget]);

  const handleSaveBudget = () => {
    const val = parseFloat(inputBudget);
    setBudget(isNaN(val) ? 0 : val);
    Alert.alert('Success', 'Shopping budget updated successfully.');
  };

  // Export to CSV utility
  const exportCSV = async () => {
    if (items.length === 0) {
      Alert.alert('Empty List', 'There are no grocery items in your list to export.');
      return;
    }

    const headers = ['Name', 'Category', 'Quantity', 'Unit', 'Price', 'Priority', 'Status', 'Notes', 'Date Added'];
    const rows = items.map((item) => [
      item.name,
      item.category,
      item.quantity,
      item.unit,
      item.price,
      item.priority,
      item.completed ? 'Purchased' : 'Pending',
      item.notes || '',
      item.addedAt
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((val) => `"${val.toString().replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    try {
      const fileUri = `${FileSystem.cacheDirectory}grocery_list.csv`;
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: 'utf8',
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Grocery List (CSV)',
          UTI: 'public.comma-separated-values-text',
        });
        addToast('CSV file shared successfully!', 'success');
      } else {
        Alert.alert('Sharing Unavailable', 'Sharing is not supported on this device.');
      }
    } catch (err) {
      console.error('CSV Export failed:', err);
      Alert.alert('Export Failed', `Could not generate or share CSV receipt file. Error: ${err.message}`);
    }
  };

  // Export Receipt TXT utility
  const exportReceiptTXT = async () => {
    if (items.length === 0) {
      Alert.alert('Empty List', 'There are no grocery items in your list to export.');
      return;
    }

    const dateStr = new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const totalCost = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const spentCost = items.filter((i) => i.completed).reduce((sum, item) => sum + item.price * item.quantity, 0);
    const remaining = budget - spentCost;

    let receiptContent = `========================================\n`;
    receiptContent += `       🥦 FreshList SHOPPING RECEIPT\n`;
    receiptContent += `========================================\n`;
    receiptContent += `Date: ${dateStr}\n`;
    receiptContent += `Budget Limit: ₹${budget.toFixed(2)}\n`;
    receiptContent += `Estimated Total: ₹${totalCost.toFixed(2)}\n`;
    receiptContent += `Total Spent: ₹${spentCost.toFixed(2)}\n`;
    receiptContent += `Remaining Budget: ₹${remaining.toFixed(2)}\n`;
    receiptContent += `----------------------------------------\n\n`;

    const pending = items.filter((i) => !i.completed);
    const purchased = items.filter((i) => i.completed);

    if (purchased.length > 0) {
      receiptContent += `🟢 PURCHASED ITEMS (${purchased.length}):\n`;
      purchased.forEach((item, index) => {
        receiptContent += `  ${index + 1}. [x] ${item.name} (${item.quantity} ${item.unit}) - ₹${(item.price * item.quantity).toFixed(2)}\n`;
        if (item.notes) receiptContent += `      Note: ${item.notes}\n`;
      });
      receiptContent += `\n`;
    }

    if (pending.length > 0) {
      receiptContent += `🟡 PENDING ITEMS (${pending.length}):\n`;
      pending.forEach((item, index) => {
        receiptContent += `  ${index + 1}. [ ] ${item.name} (${item.quantity} ${item.unit}) - ₹${(item.price * item.quantity).toFixed(2)} [Priority: ${item.priority}]\n`;
        if (item.notes) receiptContent += `      Note: ${item.notes}\n`;
      });
      receiptContent += `\n`;
    }

    receiptContent += `========================================\n`;
    receiptContent += `Generated using FreshList Grocery Planner\n`;
    receiptContent += `========================================\n`;

    try {
      const fileUri = `${FileSystem.cacheDirectory}FreshList_Receipt.txt`;
      await FileSystem.writeAsStringAsync(fileUri, receiptContent, {
        encoding: 'utf8',
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/plain',
          dialogTitle: 'Share Shopping Receipt',
          UTI: 'public.text',
        });
        addToast('Receipt text file shared!', 'success');
      } else {
        Alert.alert('Sharing Unavailable', 'Sharing is not supported on this device.');
      }
    } catch (err) {
      console.error('TXT Receipt Export failed:', err);
      Alert.alert('Export Failed', `Could not generate or share receipt text file. Error: ${err.message}`);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollContent}>
      {/* Page Title */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Settings</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Configure budget, sync options, & exports</Text>
      </View>

      {/* Budget Section */}
      <View style={[styles.card, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Feather name="dollar-sign" size={18} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Configure Budget</Text>
        </View>
        <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
          Set your shopping budget target limit. Remaining calculations will adapt to this.
        </Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.textPrimary,
                borderColor: colors.border,
                backgroundColor: colors.background
              }
            ]}
            keyboardType="numeric"
            value={inputBudget}
            onChangeText={setInputBudget}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleSaveBudget}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>



      {/* Theme Section */}
      <View style={[styles.card, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Feather name={theme === 'dark' ? 'moon' : 'sun'} size={18} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Theme Switch</Text>
        </View>
        <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
          Toggle between Dark mode and Light mode visual interfaces.
        </Text>
        <TouchableOpacity
          style={[styles.themeToggle, { borderColor: colors.border, backgroundColor: colors.background }]}
          onPress={toggleTheme}
        >
          <View style={[styles.themeIndicator, { backgroundColor: theme === 'dark' ? colors.primary : 'transparent' }]}>
            <Feather name="moon" size={14} color={theme === 'dark' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.themeText, { color: theme === 'dark' ? '#ffffff' : colors.textSecondary }]}>Dark Mode</Text>
          </View>
          <View style={[styles.themeIndicator, { backgroundColor: theme === 'light' ? colors.primary : 'transparent' }]}>
            <Feather name="sun" size={14} color={theme === 'light' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.themeText, { color: theme === 'light' ? '#ffffff' : colors.textSecondary }]}>Light Mode</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Export Section */}
      <View style={[styles.card, { backgroundColor: colors.cardSolid, borderColor: colors.border, marginBottom: 20 }]}>
        <View style={styles.cardHeader}>
          <Feather name="share-2" size={18} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Exports & Backups</Text>
        </View>
        <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
          Share or backup your grocery list data. Download as spreadsheet (CSV) or receipt format.
        </Text>

        <View style={styles.exportBtnsRow}>
          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: colors.primary }]}
            onPress={exportCSV}
          >
            <Feather name="download" size={16} color="#ffffff" style={{ marginRight: 8 }} />
            <Text style={styles.exportBtnText}>Share CSV</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: colors.primary }]}
            onPress={exportReceiptTXT}
          >
            <Feather name="file-text" size={16} color="#ffffff" style={{ marginRight: 8 }} />
            <Text style={styles.exportBtnText}>Share Receipt (TXT)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '500',
  },
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  statusDotWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
  },
  saveBtn: {
    width: 80,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  syncBtnsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  syncBtn: {
    flex: 1,
    height: 38,
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  themeIndicator: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  themeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  exportBtnsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  exportBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exportBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
