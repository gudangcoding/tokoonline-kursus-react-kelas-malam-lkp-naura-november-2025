import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../constants/theme';

const Badge = ({
  children,
  count,
  variant = 'primary',
  size = 'medium',
  position = 'top-right',
  showZero = false,
  maxCount = 99,
  style = {},
  textStyle = {},
  containerStyle = {},
}) => {
  const getBadgeStyle = () => {
    const baseStyle = [styles.badge, styles[`badge_${size}`]];
    
    if (variant === 'primary') {
      baseStyle.push(styles.primaryBadge);
    } else if (variant === 'secondary') {
      baseStyle.push(styles.secondaryBadge);
    } else if (variant === 'success') {
      baseStyle.push(styles.successBadge);
    } else if (variant === 'warning') {
      baseStyle.push(styles.warningBadge);
    } else if (variant === 'error') {
      baseStyle.push(styles.errorBadge);
    } else if (variant === 'info') {
      baseStyle.push(styles.infoBadge);
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.badgeText, styles[`badgeText_${size}`]];
    
    if (variant === 'primary') {
      baseStyle.push(styles.primaryBadgeText);
    } else if (variant === 'secondary') {
      baseStyle.push(styles.secondaryBadgeText);
    } else if (variant === 'success') {
      baseStyle.push(styles.successBadgeText);
    } else if (variant === 'warning') {
      baseStyle.push(styles.warningBadgeText);
    } else if (variant === 'error') {
      baseStyle.push(styles.errorBadgeText);
    } else if (variant === 'info') {
      baseStyle.push(styles.infoBadgeText);
    }
    
    return baseStyle;
  };

  const getPositionStyle = () => {
    switch (position) {
      case 'top-left':
        return styles.topLeft;
      case 'top-right':
        return styles.topRight;
      case 'bottom-left':
        return styles.bottomLeft;
      case 'bottom-right':
        return styles.bottomRight;
      default:
        return styles.topRight;
    }
  };

  const formatCount = (num) => {
    if (num > maxCount) {
      return `${maxCount}+`;
    }
    return num.toString();
  };

  const shouldShowBadge = () => {
    if (count === undefined || count === null) return false;
    if (count === 0 && !showZero) return false;
    return true;
  };

  if (children) {
    return (
      <View style={[styles.container, containerStyle]}>
        {children}
        {shouldShowBadge() && (
          <View style={[getBadgeStyle(), getPositionStyle(), style]}>
            <Text style={[getTextStyle(), textStyle]}>
              {formatCount(count)}
            </Text>
          </View>
        )}
      </View>
    );
  }

  if (!shouldShowBadge()) return null;

  return (
    <View style={[getBadgeStyle(), style]}>
      <Text style={[getTextStyle(), textStyle]}>
        {formatCount(count)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  
  badge: {
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 20,
  },
  
  // Sizes
  badge_small: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    minHeight: 16,
  },
  badge_medium: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    minHeight: 20,
  },
  badge_large: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 24,
  },
  
  // Variants
  primaryBadge: {
    backgroundColor: COLORS.primary,
  },
  secondaryBadge: {
    backgroundColor: COLORS.secondary,
  },
  successBadge: {
    backgroundColor: COLORS.success,
  },
  warningBadge: {
    backgroundColor: COLORS.warning,
  },
  errorBadge: {
    backgroundColor: COLORS.error,
  },
  infoBadge: {
    backgroundColor: COLORS.info,
  },
  
  // Text styles
  badgeText: {
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    textAlign: 'center',
  },
  badgeText_small: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
  },
  badgeText_medium: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
  },
  badgeText_large: {
    fontSize: TYPOGRAPHY.fontSizes.base,
  },
  
  // Text colors
  primaryBadgeText: {
    color: COLORS.white,
  },
  secondaryBadgeText: {
    color: COLORS.white,
  },
  successBadgeText: {
    color: COLORS.white,
  },
  warningBadgeText: {
    color: COLORS.white,
  },
  errorBadgeText: {
    color: COLORS.white,
  },
  infoBadgeText: {
    color: COLORS.white,
  },
  
  // Positions
  topLeft: {
    position: 'absolute',
    top: -8,
    left: -8,
  },
  topRight: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  bottomLeft: {
    position: 'absolute',
    bottom: -8,
    left: -8,
  },
  bottomRight: {
    position: 'absolute',
    bottom: -8,
    right: -8,
  },
});

export default Badge;