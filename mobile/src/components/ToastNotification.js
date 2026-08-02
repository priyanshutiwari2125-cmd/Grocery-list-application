import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { useGrocery } from '../context/GroceryContext';
import { Feather } from '@expo/vector-icons';
import { COLORS } from './Theme';

export default function ToastNotification() {
  const { toasts, removeToast, theme } = useGrocery();
  const colors = COLORS[theme] || COLORS.dark;

  if (toasts.length === 0) return null;

  return (
    <View style={styles.container}>
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        let iconName = 'info';
        let iconColor = colors.info;
        let cardBg = colors.infoBg;
        let borderColor = colors.info + '30';

        if (isSuccess) {
          iconName = 'check-circle';
          iconColor = colors.primary;
          cardBg = colors.primaryBg;
          borderColor = colors.primary + '30';
        } else if (isWarning) {
          iconName = 'wifi-off';
          iconColor = colors.warning;
          cardBg = colors.warningBg;
          borderColor = colors.warning + '30';
        } else if (isError) {
          iconName = 'alert-triangle';
          iconColor = colors.danger;
          cardBg = colors.dangerBg;
          borderColor = colors.danger + '30';
        }

        return (
          <View
            key={toast.id}
            style={[
              styles.toast,
              {
                backgroundColor: colors.cardSolid,
                borderColor: borderColor,
              },
            ]}
          >
            {/* Visual tint side indicator */}
            <View style={[styles.indicator, { backgroundColor: iconColor }]} />

            <View style={styles.content}>
              <View style={[styles.iconWrapper, { backgroundColor: cardBg }]}>
                <Feather name={iconName} size={16} color={iconColor} />
              </View>
              <Text style={[styles.text, { color: colors.textPrimary }]} numberOfLines={2}>
                {toast.message}
              </Text>
              <TouchableOpacity
                onPress={() => removeToast(toast.id)}
                style={styles.closeBtn}
              >
                <Feather name="x" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 106, // Positioned above the taller custom tab bar
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
    gap: 8,
  },
  toast: {
    width: '100%',
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    overflow: 'hidden',
  },
  indicator: {
    width: 6,
    height: '100%',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  text: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  closeBtn: {
    padding: 6,
    marginLeft: 8,
  },
});
