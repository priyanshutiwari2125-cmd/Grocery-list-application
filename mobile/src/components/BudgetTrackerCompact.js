import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useGrocery } from '../context/GroceryContext';
import { Feather } from '@expo/vector-icons';
import { COLORS } from './Theme';

export default function BudgetTrackerCompact() {
  const { items, budget, setBudget, theme } = useGrocery();
  const colors = COLORS[theme] || COLORS.dark;

  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget.toString());

  const totalCost = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const remaining = budget - totalCost;
  const isExceeded = totalCost > budget;

  const percentUsed = budget > 0 ? Math.min((totalCost / budget) * 100, 100) : 0;

  const handleSave = () => {
    const val = parseFloat(tempBudget);
    setBudget(isNaN(val) ? 0 : val);
    setIsEditing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.cardSolid, borderBottomColor: colors.border }]}>
      <View style={styles.topRow}>
        {/* Budget info */}
        <View style={styles.budgetCol}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Shopping Budget</Text>
          {isEditing ? (
            <View style={styles.editRow}>
              <Text style={[styles.symbol, { color: colors.textPrimary }]}>₹</Text>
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
                value={tempBudget}
                onChangeText={setTempBudget}
                onSubmitEditing={handleSave}
                autoFocus
              />
              <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                <Feather name="check" size={14} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.viewRow}>
              <Text style={[styles.budgetText, { color: colors.textPrimary }]}>₹{budget.toFixed(2)}</Text>
              <TouchableOpacity
                onPress={() => {
                  setTempBudget(budget.toString());
                  setIsEditing(true);
                }}
                style={styles.editBtn}
              >
                <Feather name="edit-2" size={12} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Cost stats */}
        <View style={styles.statsCol}>
          <View style={styles.statItem}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Estimated Total</Text>
            <Text style={[styles.val, { color: colors.textPrimary }]}>₹{totalCost.toFixed(2)}</Text>
          </View>
          <View style={[styles.statItem, { alignItems: 'flex-end' }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Remaining</Text>
            <Text
              style={[
                styles.val,
                { color: remaining < 0 ? colors.danger : colors.primary, fontWeight: 'bold' }
              ]}
            >
              ₹{remaining.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarWrapper}>
        <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${percentUsed}%`,
                backgroundColor: isExceeded ? colors.danger : remaining <= budget * 0.25 ? colors.warning : colors.primary
              }
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  budgetCol: {
    flex: 1,
  },
  label: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  symbol: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  input: {
    width: 65,
    height: 28,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    fontSize: 13,
    fontWeight: 'bold',
    paddingVertical: 0,
  },
  saveBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  budgetText: {
    fontSize: 16,
    fontWeight: '800',
  },
  editBtn: {
    padding: 4,
  },
  statsCol: {
    flexDirection: 'row',
    gap: 14,
  },
  statItem: {
    justifyContent: 'center',
  },
  val: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  progressBarWrapper: {
    width: '100%',
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
});
