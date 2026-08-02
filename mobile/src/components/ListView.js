import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert
} from 'react-native';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { Feather, Ionicons } from '@expo/vector-icons';
import { COLORS } from './Theme';
import ItemFormModal from './ItemFormModal';
import BudgetTrackerCompact from './BudgetTrackerCompact';

export default function ListView() {
  const {
    items,
    toggleCompleted,
    toggleFavorite,
    deleteItem,
    clearCompleted,
    clearAll,
    theme
  } = useGrocery();

  const colors = COLORS[theme] || COLORS.dark;

  // Search & Filter state
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All'); // 'All' | 'Pending' | 'Purchased'

  // Modal control
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editItemId, setEditItemId] = useState(null);

  const handleAddNewItem = () => {
    setEditItemId(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (id) => {
    setEditItemId(id);
    setIsFormOpen(true);
  };

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Pending' && !item.completed) ||
      (selectedStatus === 'Purchased' && item.completed);

    return matchesCategory && matchesStatus;
  });

  // Sort items by Date Added (Newest first)
  const sortedItems = [...filteredItems].sort((a, b) => {
    const dateA = a.addedAt ? new Date(a.addedAt).getTime() : 0;
    const dateB = b.addedAt ? new Date(b.addedAt).getTime() : 0;
    return dateB - dateA;
  });

  // Confirm Actions
  const confirmDeleteItem = (id, name) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', onPress: () => deleteItem(id), style: 'destructive' }
      ]
    );
  };

  const confirmClearCompleted = () => {
    Alert.alert(
      'Clear Purchased',
      'Remove all completed/purchased items from the list?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', onPress: () => clearCompleted(), style: 'destructive' }
      ]
    );
  };

  const confirmClearAll = () => {
    Alert.alert(
      'Clear Entire List',
      'Are you absolutely sure you want to remove ALL items? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', onPress: () => clearAll(), style: 'destructive' }
      ]
    );
  };

  const renderItemCard = ({ item }) => {
    const cat = CATEGORIES[item.category] || CATEGORIES.Others;
    let priorityColor = colors.primary;
    if (item.priority === 'Medium') priorityColor = colors.warning;
    if (item.priority === 'High') priorityColor = colors.danger;

    return (
      <View
        style={[
          styles.itemCard,
          {
            backgroundColor: colors.cardSolid,
            borderColor: colors.border,
            borderLeftColor: priorityColor
          }
        ]}
      >
        {/* Toggle check */}
        <TouchableOpacity
          onPress={() => toggleCompleted(item.id)}
          style={[
            styles.checkCircle,
            {
              borderColor: item.completed ? colors.primary : colors.textSecondary,
              backgroundColor: item.completed ? colors.primaryBg : 'transparent'
            }
          ]}
        >
          {item.completed && <Feather name="check" size={14} color={colors.primary} />}
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.cardDetails}>
          <View style={styles.cardHeaderRow}>
            {/* Category badge */}
            <View style={[styles.catBadge, { backgroundColor: cat.bg || colors.border }]}>
              <Text style={{ fontSize: 9, marginRight: 2 }}>{cat.icon}</Text>
              <Text style={[styles.catBadgeText, { color: cat.color || colors.textPrimary }]}>
                {cat.name}
              </Text>
            </View>

            {/* Favorite / Star */}
            <TouchableOpacity onPress={() => toggleFavorite(item.id)} style={styles.starBtn}>
              <Ionicons
                name={item.favorite ? 'star' : 'star-outline'}
                size={16}
                color={item.favorite ? colors.warning : colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.itemName,
              {
                color: colors.textPrimary,
                textDecorationLine: item.completed ? 'line-through' : 'none',
                opacity: item.completed ? 0.5 : 1
              }
            ]}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
            Qty: {item.quantity} {item.unit} · Est: ₹{(item.price * item.quantity).toFixed(2)}
          </Text>

          {item.notes && item.notes.trim() !== '' && (
            <View style={[styles.notesWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={[styles.notesText, { color: colors.textSecondary }]} numberOfLines={2}>
                📝 {item.notes}
              </Text>
            </View>
          )}
        </View>

        {/* Actions Buttons */}
        <View style={styles.cardActions}>
          <TouchableOpacity onPress={() => handleEditItem(item.id)} style={styles.actionBtn}>
            <Feather name="edit-2" size={14} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => confirmDeleteItem(item.id, item.name)} style={styles.actionBtn}>
            <Feather name="trash-2" size={14} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Budget Bar */}
      <BudgetTrackerCompact />

      {/* Header View Options */}
      <View style={styles.headerFilters}>
        {/* Filters Scroll Areas */}
        <View style={styles.filtersWrapper}>
          {/* Categories Horizontal */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {['All', ...Object.keys(CATEGORIES)].map((catKey) => {
              const isSelected = selectedCategory === catKey;
              const cat = CATEGORIES[catKey];
              return (
                <TouchableOpacity
                  key={catKey}
                  style={[
                    styles.pill,
                    {
                      borderColor: colors.border,
                      backgroundColor: isSelected ? colors.primary : colors.cardSolid
                    }
                  ]}
                  onPress={() => setSelectedCategory(catKey)}
                >
                  <Text style={[styles.pillText, { color: isSelected ? '#ffffff' : colors.textPrimary }]}>
                    {cat ? `${cat.icon} ${cat.name}` : '🌐 All Categories'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Status Horizontal */}
          <View style={styles.filterGroupRow}>
            <Text style={[styles.filterLabel, { color: colors.textSecondary }]}>Status:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.innerScroll}>
              {['All', 'Pending', 'Purchased'].map((s) => {
                const isSelected = selectedStatus === s;
                return (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.smallPill,
                      {
                        borderColor: colors.border,
                        backgroundColor: isSelected ? colors.primary : colors.cardSolid
                      }
                    ]}
                    onPress={() => setSelectedStatus(s)}
                  >
                    <Text style={[styles.smallPillText, { color: isSelected ? '#ffffff' : colors.textPrimary }]}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Clear Buttons */}
          <View style={styles.actionRow}>
            {/* Clear Actions */}
            <View style={styles.clearActions}>
              {items.some((i) => i.completed) && (
                <TouchableOpacity onPress={confirmClearCompleted} style={styles.clearBtn}>
                  <Text style={[styles.clearBtnText, { color: colors.warning }]}>Clear Purchased</Text>
                </TouchableOpacity>
              )}
              {items.length > 0 && (
                <TouchableOpacity onPress={confirmClearAll} style={styles.clearBtn}>
                  <Text style={[styles.clearBtnText, { color: colors.danger }]}>Clear All</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Main List */}
      <FlatList
        data={sortedItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItemCard}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Grocery Items</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {items.length === 0
                ? 'Your grocery list is empty. Tap the button below to add your first item!'
                : 'No items match your active search and filter options.'}
            </Text>
            {items.length === 0 && (
              <TouchableOpacity
                style={[styles.addFirstBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddNewItem}
              >
                <Feather name="plus" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Add Item</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={handleAddNewItem}
      >
        <Feather name="plus" size={24} color="#ffffff" />
      </TouchableOpacity>

      {/* Form Modal */}
      <ItemFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        editItemId={editItemId}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerFilters: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  filtersWrapper: {
    gap: 6,
  },
  filterScroll: {
    flexGrow: 0,
    marginVertical: 4,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  filterGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    width: 60,
  },
  innerScroll: {
    flexGrow: 0,
  },
  smallPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallPillText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 6,
    paddingBottom: 6,
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortBtn: {
    paddingVertical: 2,
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  clearActions: {
    flexDirection: 'row',
    gap: 8,
  },
  clearBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  clearBtnText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80, // Prevent overlapping FAB
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 5,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  catBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  starBtn: {
    padding: 4,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: 11,
    fontWeight: '500',
  },
  notesWrapper: {
    marginTop: 6,
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  notesText: {
    fontSize: 10.5,
    fontStyle: 'italic',
    lineHeight: 14,
  },
  cardActions: {
    flexDirection: 'row',
    marginLeft: 8,
    gap: 4,
  },
  actionBtn: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  addFirstBtn: {
    flexDirection: 'row',
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 999,
  },
});
