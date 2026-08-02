import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { Feather } from '@expo/vector-icons';
import { COLORS } from './Theme';

const UNITS = ['piece', 'kg', 'g', 'litre', 'ml', 'packet', 'bottle', 'dozen', 'box', 'can'];

export default function ItemFormModal({ isOpen, onClose, editItemId }) {
  const { addItem, editItem, items, theme } = useGrocery();
  const colors = COLORS[theme] || COLORS.dark;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Vegetables');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('piece');
  const [price, setPrice] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [notes, setNotes] = useState('');



  useEffect(() => {
    if (isOpen) {
      if (editItemId) {
        const item = items.find((i) => i.id === editItemId);
        if (item) {
          setName(item.name);
          setCategory(item.category);
          setQuantity(item.quantity.toString());
          setUnit(item.unit);
          setPrice(item.price ? item.price.toString() : '');
          setPriority(item.priority || 'Medium');
          setNotes(item.notes || '');
        }
      } else {
        setName('');
        setCategory('Vegetables');
        setQuantity('1');
        setUnit('piece');
        setPrice('');
        setPriority('Medium');
        setNotes('');
      }
      // Reset scroll states
    }
  }, [isOpen, editItemId, items]);

  const handleSubmit = () => {
    if (!name.trim()) return;

    const parsedPrice = parseFloat(price);
    const itemData = {
      name: name.trim(),
      category,
      quantity: parseFloat(quantity) || 1,
      unit,
      price: isNaN(parsedPrice) ? 0.0 : parsedPrice,
      priority,
      notes: notes.trim()
    };

    if (editItemId) {
      editItem(editItemId, itemData);
    } else {
      addItem(itemData);
    }
    onClose();
  };

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.avoidingView}
          >
            <View style={[styles.modalContainer, { backgroundColor: colors.cardSolid }]}>
              {/* Header */}
              <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>
                  {editItemId ? '✏️ Edit Grocery Item' : '🥦 Add Grocery Item'}
                </Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Feather name="x" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Form Scroll Area */}
              <ScrollView style={styles.formScroll} contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
                {/* Item Name */}
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Item Name <Text style={{ color: colors.danger }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: colors.textPrimary,
                        borderColor: colors.border,
                        backgroundColor: colors.background
                      }
                    ]}
                    placeholder="e.g. Fresh Red Tomatoes"
                    placeholderTextColor={colors.textSecondary}
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                {/* Category Selector */}
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                    {Object.keys(CATEGORIES).map((catKey) => {
                      const cat = CATEGORIES[catKey];
                      const isSelected = category === catKey;
                      return (
                        <TouchableOpacity
                          key={catKey}
                          style={[
                            styles.chip,
                            {
                              borderColor: isSelected ? colors.primary : colors.border,
                              backgroundColor: isSelected ? colors.primaryBg : colors.background
                            }
                          ]}
                          onPress={() => setCategory(catKey)}
                        >
                          <Text style={{ fontSize: 13, marginRight: 4 }}>{cat.icon}</Text>
                          <Text style={{ color: colors.textPrimary, fontSize: 12, fontWeight: 'bold' }}>
                            {cat.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Priority Selector */}
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Priority</Text>
                  <View style={[styles.priorityRow, { borderColor: colors.border, backgroundColor: colors.background }]}>
                    {['Low', 'Medium', 'High'].map((p) => {
                      const isActive = priority === p;
                      let activeBg = colors.primary;
                      if (p === 'Medium') activeBg = colors.warning;
                      if (p === 'High') activeBg = colors.danger;

                      return (
                        <TouchableOpacity
                          key={p}
                          style={[
                            styles.priorityBtn,
                            isActive && { backgroundColor: activeBg }
                          ]}
                          onPress={() => setPriority(p)}
                        >
                          <Text
                            style={[
                              styles.priorityBtnText,
                              { color: isActive ? '#ffffff' : colors.textSecondary }
                            ]}
                          >
                            {p}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Quantity, Unit & Price */}
                <View style={styles.formRow}>
                  {/* Quantity */}
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Quantity</Text>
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
                      value={quantity}
                      onChangeText={setQuantity}
                    />
                  </View>

                  {/* Unit Selector */}
                  <View style={[styles.formGroup, { flex: 1.2 }]}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Unit</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                      {UNITS.map((u) => {
                        const isSelected = unit === u;
                        return (
                          <TouchableOpacity
                            key={u}
                            style={[
                              styles.unitChip,
                              {
                                borderColor: isSelected ? colors.primary : colors.border,
                                backgroundColor: isSelected ? colors.primaryBg : colors.background
                              }
                            ]}
                            onPress={() => setUnit(u)}
                          >
                            <Text style={{ color: isSelected ? colors.primary : colors.textPrimary, fontSize: 12, fontWeight: 'bold' }}>
                              {u}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>

                  {/* Price */}
                  <View style={[styles.formGroup, { flex: 1.2 }]}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Price (₹)</Text>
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
                      placeholder="0.00"
                      placeholderTextColor={colors.textSecondary}
                      value={price}
                      onChangeText={setPrice}
                    />
                  </View>
                </View>

                {/* Custom Notes */}
                <View style={[styles.formGroup, { marginBottom: 24 }]}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>Notes (Optional)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      styles.textArea,
                      {
                        color: colors.textPrimary,
                        borderColor: colors.border,
                        backgroundColor: colors.background
                      }
                    ]}
                    multiline
                    numberOfLines={3}
                    placeholder="e.g. Get the organic brand if available"
                    placeholderTextColor={colors.textSecondary}
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>
              </ScrollView>

              {/* Footer Buttons */}
              <View style={[styles.footer, { borderTopColor: colors.border }]}>
                <TouchableOpacity
                  style={[styles.cancelBtn, { borderColor: colors.border }]}
                  onPress={onClose}
                >
                  <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.saveBtn,
                    {
                      backgroundColor: colors.primary,
                      opacity: name.trim() ? 1 : 0.6
                    }
                  ]}
                  disabled={!name.trim()}
                  onPress={handleSubmit}
                >
                  <Feather name="save" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Save Item</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  avoidingView: {
    maxHeight: '90%',
    width: '100%',
  },
  modalContainer: {
    width: '100%',
    maxHeight: '100%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'between',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  closeBtn: {
    padding: 6,
  },
  formScroll: {
    width: '100%',
    flexShrink: 1,
  },
  formContent: {
    padding: 24,
  },
  formGroup: {
    marginBottom: 16,
    position: 'relative',
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    zIndex: 99, // Ensure dropdown overlays aren't clipped by lower elements
  },
  label: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  textArea: {
    height: 80,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: 'top',
  },
  chipScroll: {
    flexGrow: 0,
    marginVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
  },
  unitChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderTopWidth: 1,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    flex: 1.5,
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
