import React from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions } from 'react-native';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { Feather } from '@expo/vector-icons';
import { COLORS } from './Theme';

export default function DashboardView() {
  const { items, budget, theme } = useGrocery();
  const colors = COLORS[theme] || COLORS.dark;

  // Metrics Calculations
  const totalItems = items.length;
  const purchasedItems = items.filter((item) => item.completed).length;
  const pendingItems = totalItems - purchasedItems;
  const progressPercent = totalItems > 0 ? Math.round((purchasedItems / totalItems) * 100) : 0;

  const totalCost = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const spentCost = items.filter((item) => item.completed).reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const remainingBudget = budget - spentCost;

  const isExceeded = spentCost > budget;
  const isApproaching = spentCost <= budget && remainingBudget <= budget * 0.25 && budget > 0;

  // Group costs by category
  const categoryStats = Object.keys(CATEGORIES).reduce((acc, cat) => {
    acc[cat] = { cost: 0, count: 0 };
    return acc;
  }, {});

  items.forEach((item) => {
    const cost = item.price * item.quantity;
    const cat = item.category || 'Others';
    if (categoryStats[cat]) {
      categoryStats[cat].cost += cost;
      categoryStats[cat].count += 1;
    } else {
      categoryStats[cat] = { cost, count: 1 };
    }
  });

  // Sort categories by cost descending, filtering out empty ones
  const activeCategories = Object.keys(categoryStats)
    .filter((cat) => categoryStats[cat].count > 0)
    .sort((a, b) => categoryStats[b].cost - categoryStats[a].cost);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollContent}>
      {/* Page Title */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Overview</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>FreshList expenditure & progress tracking</Text>
      </View>

      {/* Metrics Row 1 */}
      <View style={styles.metricsRow}>
        {/* Total Items */}
        <View style={[styles.metricCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
            <Feather name="shopping-bag" size={20} color="#3b82f6" />
          </View>
          <View style={styles.metricText}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Total Items</Text>
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>{totalItems}</Text>
          </View>
        </View>

        {/* Pending Items */}
        <View style={[styles.metricCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
            <Feather name="clock" size={20} color="#f59e0b" />
          </View>
          <View style={styles.metricText}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Pending</Text>
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>{pendingItems}</Text>
          </View>
        </View>
      </View>

      {/* Metrics Row 2 */}
      <View style={styles.metricsRow}>
        {/* Purchased */}
        <View style={[styles.metricCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
            <Feather name="check-square" size={20} color="#10b981" />
          </View>
          <View style={styles.metricText}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Purchased</Text>
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>{purchasedItems}</Text>
          </View>
        </View>

        {/* Total Spent */}
        <View style={[styles.metricCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(168, 85, 247, 0.1)' }]}>
            <Feather name="dollar-sign" size={20} color="#a855f7" />
          </View>
          <View style={styles.metricText}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Total Spent</Text>
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>₹{spentCost.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Shopping Progress */}
      <View style={[styles.glassCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Shopping Progress</Text>
        <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
          You've purchased {purchasedItems} out of {totalItems} items. Keep going!
        </Text>
        <View style={styles.progressRow}>
          <Text style={[styles.percentText, { color: colors.primary }]}>{progressPercent}%</Text>
          <Text style={[styles.percentSub, { color: colors.textSecondary }]}>Completion Rate</Text>
        </View>
        <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>
      </View>

      {/* Financial Health Summary */}
      <View style={[styles.glassCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
        <View style={styles.budgetHeader}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Financial Health</Text>
          {isExceeded ? (
            <View style={[styles.alertBadge, { backgroundColor: colors.dangerBg, borderColor: colors.danger + '30' }]}>
              <Feather name="alert-octagon" size={12} color={colors.danger} />
              <Text style={[styles.alertText, { color: colors.danger }]}>OVER LIMIT</Text>
            </View>
          ) : isApproaching ? (
            <View style={[styles.alertBadge, { backgroundColor: colors.warningBg, borderColor: colors.warning + '30' }]}>
              <Feather name="alert-triangle" size={12} color={colors.warning} />
              <Text style={[styles.alertText, { color: colors.warning }]}>LIMIT NEAR</Text>
            </View>
          ) : (
            <View style={[styles.alertBadge, { backgroundColor: colors.primaryBg, borderColor: colors.primary + '30' }]}>
              <Feather name="trending-up" size={12} color={colors.primary} />
              <Text style={[styles.alertText, { color: colors.primary }]}>HEALTHY</Text>
            </View>
          )}
        </View>

        <View style={styles.budgetDetails}>
          <View style={[styles.budgetDetailRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Est. Total Cost</Text>
            <Text style={[styles.budgetVal, { color: colors.textPrimary }]}>₹{totalCost.toFixed(2)}</Text>
          </View>
          <View style={[styles.budgetDetailRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Spent Cost</Text>
            <Text style={[styles.budgetVal, { color: colors.primary }]}>₹{spentCost.toFixed(2)}</Text>
          </View>
          <View style={[styles.budgetDetailRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Remaining Budget</Text>
            <Text
              style={[
                styles.budgetVal,
                { color: remainingBudget < 0 ? colors.danger : colors.textPrimary, fontWeight: 'bold' },
              ]}
            >
              ₹{remainingBudget.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Category Cost Breakdown */}
      <View style={[styles.glassCard, { backgroundColor: colors.cardSolid, borderColor: colors.border, marginBottom: 20 }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary, marginBottom: 14 }]}>Category Cost Breakdown</Text>
        {activeCategories.length === 0 ? (
          <Text style={[styles.emptyBreakdown, { color: colors.textSecondary }]}>
            No items in list to display category statistics.
          </Text>
        ) : (
          <View style={styles.categoryList}>
            {activeCategories.map((catKey) => {
              const stats = categoryStats[catKey];
              const percentage = totalCost > 0 ? Math.round((stats.cost / totalCost) * 100) : 0;
              const cat = CATEGORIES[catKey] || CATEGORIES.Others;

              return (
                <View key={catKey} style={styles.categoryItem}>
                  <View style={styles.categoryItemHeader}>
                    <View style={styles.categoryNameRow}>
                      <Text style={styles.categoryIcon}>{cat.icon}</Text>
                      <Text style={[styles.categoryName, { color: colors.textPrimary }]}>
                        {cat.name} <Text style={{ fontSize: 11, fontWeight: 'normal', color: colors.textSecondary }}>({stats.count})</Text>
                      </Text>
                    </View>
                    <Text style={[styles.categoryCost, { color: colors.textPrimary }]}>
                      ₹{stats.cost.toFixed(2)} <Text style={{ fontSize: 11, fontWeight: 'normal', color: colors.textSecondary }}>({percentage}%)</Text>
                    </Text>
                  </View>
                  <View style={[styles.categoryBarBg, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.categoryBarFill,
                        {
                          width: `${percentage}%`,
                          backgroundColor: cat.color || colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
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
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  metricCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  metricText: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricVal: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  glassCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardDesc: {
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 16,
    marginBottom: 8,
  },
  percentText: {
    fontSize: 32,
    fontWeight: '900',
    marginRight: 8,
  },
  percentSub: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressBarBg: {
    width: '100%',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  alertText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  budgetDetails: {
    width: '100%',
  },
  budgetDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  budgetLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  budgetVal: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyBreakdown: {
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 16,
  },
  categoryList: {
    gap: 14,
  },
  categoryItem: {
    width: '100%',
  },
  categoryItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  categoryCost: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  categoryBarBg: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 3,
  },
});
