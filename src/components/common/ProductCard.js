import React, { useState, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { formatCurrency } from '../../utils/helpers';
import Badge from './Badge';

const ProductCard = ({
  product,
  onPress,
  onAddToCart,
  onToggleFavorite,
  isFavorite = false,
  showAddToCart = true,
  showFavorite = true,
  variant = 'default', // default, horizontal, compact
  style = {},
}) => {
  const {
    id,
    name,
    price,
    originalPrice,
    discount,
    image,
    rating,
    reviewCount,
    stock,
    category,
  } = product;

  const hasDiscount = discount && discount > 0;
  const isOutOfStock = stock === 0;

  // Fallback image if remote URL fails
  const placeholderImage = useMemo(() => require('../../../assets/icon.png'), []);
  const initialSource = useMemo(() => (
    typeof image === 'string' ? { uri: image } : (image || placeholderImage)
  ), [image, placeholderImage]);
  const [imageSource, setImageSource] = useState(initialSource);

  const renderImage = () => (
    <View style={[
      styles.imageContainer,
      variant === 'horizontal' && styles.horizontalImageContainer
    ]}>
      <Image
        source={imageSource}
        style={[
          styles.image,
          variant === 'horizontal' && styles.horizontalImage
        ]}
        resizeMode="cover"
        onError={() => setImageSource(placeholderImage)}
      />
      
      {hasDiscount && (
        <Badge
          count={`${discount}%`}
          variant="error"
          size="small"
          position="top-left"
          style={styles.discountBadge}
        />
      )}
      
      {isOutOfStock && (
        <View style={styles.outOfStockOverlay}>
          <Text style={styles.outOfStockText}>Stok Habis</Text>
        </View>
      )}
      
      {showFavorite && (
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => onToggleFavorite && onToggleFavorite(product)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? COLORS.error : COLORS.white}
          />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderContent = () => (
    <View style={[
      styles.content,
      variant === 'horizontal' && styles.horizontalContent
    ]}>
      <Text style={styles.productName} numberOfLines={2}>
        {name}
      </Text>
      
      {category && (
        <TouchableOpacity
          onPress={() => onCategoryPress && onCategoryPress(category)}
          style={styles.categoryBadge}
          activeOpacity={0.7}
        >
          <Ionicons name="pricetag-outline" size={12} color={COLORS.primary} />
          <Text style={styles.categoryBadgeText} numberOfLines={1}>
            {category}
          </Text>
        </TouchableOpacity>
      )}
      
      <View style={styles.ratingContainer}>
        <Ionicons name="star" size={14} color={COLORS.warning} />
        <Text style={styles.rating}>
          {rating || 0} ({reviewCount || 0})
        </Text>
      </View>
      
      <View style={styles.priceContainer}>
        <Text style={styles.price}>
          {formatCurrency(price)}
        </Text>
        {hasDiscount && originalPrice && (
          <Text style={styles.originalPrice}>
            {formatCurrency(originalPrice)}
          </Text>
        )}
      </View>
      
      {stock && stock > 0 && stock <= 10 && (
        <Text style={styles.stockWarning}>
          Tersisa {stock} item
        </Text>
      )}
    </View>
  );

  const renderAddToCartButton = () => {
    if (!showAddToCart || isOutOfStock) return null;
    
    return (
      <TouchableOpacity
        style={styles.addToCartButton}
        onPress={() => onAddToCart && onAddToCart(product)}
        hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
      >
        <Ionicons name="add" size={16} color={COLORS.white} />
      </TouchableOpacity>
    );
  };

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity
        style={[styles.card, styles.horizontalCard, style]}
        onPress={() => onPress && onPress(product)}
        activeOpacity={0.7}
      >
        {renderImage()}
        {renderContent()}
        {renderAddToCartButton()}
      </TouchableOpacity>
    );
  }

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        style={[styles.card, styles.compactCard, style]}
        onPress={() => onPress && onPress(product)}
        activeOpacity={0.7}
      >
        {renderImage()}
        <View style={styles.compactContent}>
          <Text style={styles.compactName} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.compactPrice}>
            {formatCurrency(price)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={() => onPress && onPress(product)}
      activeOpacity={0.7}
    >
      {renderImage()}
      {renderContent()}
      {renderAddToCartButton()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.sm,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  
  horizontalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  
  compactCard: {
    width: 150,
    marginRight: SPACING.sm,
  },
  
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 150,
  },
  
  horizontalImageContainer: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
  },
  
  image: {
    width: '100%',
    height: '100%',
  },
  
  horizontalImage: {
    borderRadius: BORDER_RADIUS.md,
  },
  
  discountBadge: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
  },
  
  outOfStockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  outOfStockText: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
  },
  
  favoriteButton: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: BORDER_RADIUS.full,
    padding: SPACING.xs,
  },
  
  content: {
    padding: SPACING.sm,
    flex: 1,
  },
  
  horizontalContent: {
    marginLeft: SPACING.sm,
    padding: 0,
  },
  
  compactContent: {
    padding: SPACING.xs,
  },
  
  productName: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  compactName: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  category: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },

  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginBottom: SPACING.xs,
    gap: 6,
  },
  categoryBadgeText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.primary,
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  rating: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  price: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.primary,
  },
  
  compactPrice: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.primary,
  },
  
  originalPrice: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
    marginLeft: SPACING.xs,
  },
  
  stockWarning: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.warning,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  
  addToCartButton: {
    position: 'absolute',
    bottom: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    padding: SPACING.xs,
    ...SHADOWS.sm,
  },
});

export default ProductCard;