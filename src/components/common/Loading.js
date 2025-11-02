import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet, Modal } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';

const Loading = ({
  visible = true,
  text = 'Loading...',
  size = 'large',
  color = COLORS.primary,
  overlay = false,
  style = {},
  textStyle = {},
}) => {
  if (overlay) {
    return (
      <Modal
        transparent
        visible={visible}
        animationType="fade"
      >
        <View style={styles.overlay}>
          <View style={styles.overlayContent}>
            <ActivityIndicator size={size} color={color} />
            {text && (
              <Text style={[styles.overlayText, textStyle]}>{text}</Text>
            )}
          </View>
        </View>
      </Modal>
    );
  }

  if (!visible) return null;

  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={color} />
      {text && (
        <Text style={[styles.text, textStyle]}>{text}</Text>
      )}
    </View>
  );
};

// Skeleton loading component for better UX
export const SkeletonLoader = ({ 
  width = '100%', 
  height = 20, 
  borderRadius = 4,
  style = {} 
}) => {
  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
        },
        style
      ]}
    />
  );
};

// Product card skeleton
export const ProductCardSkeleton = () => {
  return (
    <View style={styles.productCardSkeleton}>
      <SkeletonLoader height={150} borderRadius={8} style={{ marginBottom: SPACING.sm }} />
      <SkeletonLoader height={16} width="80%" style={{ marginBottom: SPACING.xs }} />
      <SkeletonLoader height={14} width="60%" style={{ marginBottom: SPACING.xs }} />
      <SkeletonLoader height={18} width="40%" />
    </View>
  );
};

// List item skeleton
export const ListItemSkeleton = () => {
  return (
    <View style={styles.listItemSkeleton}>
      <SkeletonLoader width={50} height={50} borderRadius={25} />
      <View style={styles.listItemContent}>
        <SkeletonLoader height={16} width="70%" style={{ marginBottom: SPACING.xs }} />
        <SkeletonLoader height={14} width="50%" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  
  text: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  overlayContent: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 120,
  },
  
  overlayText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  
  skeleton: {
    backgroundColor: COLORS.gray200,
    opacity: 0.7,
  },
  
  productCardSkeleton: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    marginBottom: SPACING.sm,
  },
  
  listItemSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    marginBottom: SPACING.xs,
  },
  
  listItemContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
});

export default Loading;