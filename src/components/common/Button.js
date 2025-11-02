import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';

const Button = ({
  title,
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon = null,
  style = {},
  textStyle = {},
  ...props
}) => {
  const buttonTitle = title ?? label ?? '';
  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[`button_${size}`]];
    
    if (variant === 'primary') {
      return [...baseStyle, styles.primaryButton];
    } else if (variant === 'secondary') {
      return [...baseStyle, styles.secondaryButton];
    } else if (variant === 'outline') {
      return [...baseStyle, styles.outlineButton];
    } else if (variant === 'ghost') {
      return [...baseStyle, styles.ghostButton];
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.buttonText, styles[`buttonText_${size}`]];
    
    if (variant === 'primary') {
      return [...baseStyle, styles.primaryButtonText];
    } else if (variant === 'secondary') {
      return [...baseStyle, styles.secondaryButtonText];
    } else if (variant === 'outline') {
      return [...baseStyle, styles.outlineButtonText];
    } else if (variant === 'ghost') {
      return [...baseStyle, styles.ghostButtonText];
    }
    
    return baseStyle;
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator 
          color={variant === 'primary' ? COLORS.white : COLORS.primary} 
          size="small" 
        />
      );
    }

    return (
      <>
        {icon && icon}
        <Text style={[getTextStyle(), textStyle]}>{buttonTitle}</Text>
      </>
    );
  };

  if (variant === 'primary' && !disabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={[{ opacity: disabled ? 0.6 : 1 }, style]}
        {...props}
      >
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={getButtonStyle()}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        getButtonStyle(),
        { opacity: disabled ? 0.6 : 1 },
        style
      ]}
      {...props}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  
  // Sizes
  button_small: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    minHeight: 36,
  },
  button_medium: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    minHeight: 48,
  },
  button_large: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    minHeight: 56,
  },
  
  // Variants
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: COLORS.secondary,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  ghostButton: {
    backgroundColor: 'transparent',
  },
  
  // Text styles
  buttonText: {
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    textAlign: 'center',
  },
  buttonText_small: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
  },
  buttonText_medium: {
    fontSize: TYPOGRAPHY.fontSizes.base,
  },
  buttonText_large: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
  },
  
  // Text colors
  primaryButtonText: {
    color: COLORS.white,
  },
  secondaryButtonText: {
    color: COLORS.white,
  },
  outlineButtonText: {
    color: COLORS.primary,
  },
  ghostButtonText: {
    color: COLORS.primary,
  },
});

export default Button;