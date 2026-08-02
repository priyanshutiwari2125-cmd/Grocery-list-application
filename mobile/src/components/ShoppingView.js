import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { Feather } from '@expo/vector-icons';
import { COLORS } from './Theme';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function ShoppingView() {
  const { items, toggleCompleted, budget, theme } = useGrocery();
  const colors = COLORS[theme] || COLORS.dark;

  const [animatingIds, setAnimatingIds] = useState([]);

  // Filters only pending items
  const pendingItems = items.filter((item) => !item.completed);
  const totalCost = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const remaining = budget - totalCost;

  const handleCheck = (id) => {
    // Add to animating list to trigger fading styling
    setAnimatingIds((prev) => [...prev, id]);

    // Delay the context toggle so the animation plays out
    setTimeout(() => {
      // Trigger a layout transition
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      toggleCompleted(id);
      setAnimatingIds((prev) => prev.filter((itemId) => itemId !== id));
    }, 500); // 500ms matching transition speed
  };

  const renderShoppingCard = ({ item }) => {
    const cat = CATEGORIES[item.category] || CATEGORIES.Others;
    const isAnimating = animatingIds.includes(item.id);

    return (
      <TouchableOpacity
        key={item.id}
        activeOpacity={0.8}
        onPress={() => !isAnimating && handleCheck(item.id)}
        style={[
          styles.card,
          {
            backgroundColor: colors.cardSolid,
            borderColor: isAnimating ? colors.primary + '50' : colors.border
          },
          isAnimating && styles.cardAnimating
        ]}
      >
        <View style={styles.cardContent}>
          {/* Check Circle */}
          <View
            style={[
              styles.checkRing,
              {
                borderColor: isAnimating ? colors.primary : colors.textSecondary,
                backgroundColor: isAnimating ? colors.primary : 'transparent'
              }
            ]}
          >
            {isAnimating && <Feather name="check" size={18} color="#ffffff" />}
          </View>

          {/* Details */}
          <View style={styles.details}>
            <View style={styles.row}>
              <View style={[styles.catBadge, { backgroundColor: cat.bg || colors.border }]}>
                <Text style={{ fontSize: 9, marginRight: 2 }}>{cat.icon}</Text>
                <Text style={[styles.catBadgeText, { color: cat.color || colors.textPrimary }]}>
                  {cat.name}
                </Text>
              </View>

              {item.priority === 'High' && (
                <View style={[styles.priorityDot, { backgroundColor: colors.danger }]} />
              )}
            </View>

            <Text
              style={[
                styles.itemName,
                {
                  color: colors.textPrimary,
                  textDecorationLine: isAnimating ? 'line-through' : 'none',
                  opacity: isAnimating ? 0.4 : 1
                }
              ]}
              numberOfLines={1}
            >
              {item.name}
            </Text>

            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Qty: {item.quantity} {item.unit} · Est: ₹{(item.price * item.quantity).toFixed(2)}
            </Text>

            {item.notes && item.notes.trim() !== '' && (
              <Text style={[styles.notes, { color: colors.textSecondary }]} numberOfLines={1}>
                📝 {item.notes}
              </Text>
            )}
          </View>
        </View>

        {item.notes && (
          <Feather name="info" size={14} color={colors.textSecondary} style={styles.infoIcon} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Shopping Mode Banner Info */}
      <View style={[styles.banner, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
        <View style={styles.bannerLeft}>
          <View style={[styles.iconWrapper, { backgroundColor: colors.primaryBg }]}>
            <Feather name="shopping-cart" size={18} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.bannerTitle, { color: colors.textPrimary }]}>Shopping Mode</Text>
            <Text style={[styles.bannerSubtitle, { color: colors.textSecondary }]}>
              Tap items to check them off the list.
            </Text>
          </View>
        </View>

        <View style={styles.bannerRight}>
          <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Budget Left</Text>
          <Text
            style={[
              styles.budgetRemaining,
              { color: remaining < 0 ? colors.danger : colors.primary }
            ]}
          >
            ₹{remaining.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Checklist FlatList */}
      <FlatList
        data={pendingItems}
        keyExtractor={(item) => item.id}
        renderItem={renderShoppingCard}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={[styles.emptyContainer, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Shopping Complete!</Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              You have marked off all items from your shopping checklist. Ready to checkout!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  bannerSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  bannerRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  budgetLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  budgetRemaining: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  listContainer: {
    padding: 16,
    paddingTop: 4,
    paddingBottom: 40,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  cardAnimating: {
    opacity: 0.3,
    transform: [{ scale: 0.98 }, { translateX: 6 }],
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  checkRing: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  details: {
    flex: 1,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginRight: 6,
  },
  catBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  itemName: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  meta: {
    fontSize: 11,
    fontWeight: '500',
  },
  notes: {
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 4,
  },
  infoIcon: {
    padding: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    marginTop: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 240,
  },
});
