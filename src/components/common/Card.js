import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';

const Card = ({
  children,
  style = {},
  onPress,
  variant = 'default',
  padding = 'medium',
  shadow = true,
  ...props
}) => {
  const getCardStyle = () => {
    const baseStyle = [styles.card];
    
    // Add shadow
    if (shadow) {
      baseStyle.push(SHADOWS.sm);
    }
    
    // Add padding
    if (padding === 'none') {
      baseStyle.push(styles.paddingNone);
    } else if (padding === 'small') {
      baseStyle.push(styles.paddingSmall);
    } else if (padding === 'medium') {
      baseStyle.push(styles.paddingMedium);
    } else if (padding === 'large') {
      baseStyle.push(styles.paddingLarge);
    }
    
    // Add variant styles
    if (variant === 'outlined') {
      baseStyle.push(styles.outlined);
    } else if (variant === 'elevated') {
      baseStyle.push(styles.elevated);
    }
    
    return baseStyle;
  };

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[getCardStyle(), style]}
        activeOpacity={0.7}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[getCardStyle(), style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  
  // Padding variants
  paddingNone: {
    padding: 0,
  },
  paddingSmall: {
    padding: SPACING.sm,
  },
  paddingMedium: {
    padding: SPACING.md,
  },
  paddingLarge: {
    padding: SPACING.lg,
  },
  
  // Style variants
  outlined: {
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  elevated: {
    ...SHADOWS.md,
    backgroundColor: COLORS.white,
  },
});

export default Card;