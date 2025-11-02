import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Text, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { Header, SearchBar, ProductCard } from '../../src/components/common';
import { SPACING, COLORS } from '../../src/constants/theme';
import { useAuth } from '../../src/hooks/redux';
import { fetchProducts, fetchCategories, addToFavorites, removeFromFavorites, fetchWishlist, addToWishlist, removeFromWishlist } from '../../src/store/slices/productSlice';
import { addToCart } from '../../src/store/slices/cartSlice';

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const { isAuthenticated, user } = useAuth();

  // Grid calculations for 2-column layout
  const screenWidth = Dimensions.get('window').width;
  const horizontalPadding = SPACING.md * 2;
  const columnGutter = SPACING.sm;
  const cardWidth = Math.floor((screenWidth - horizontalPadding - columnGutter) / 2);

  const { products, isLoading, pagination, favorites, categories } = useSelector((state) => state.products);

  // Load first page & when filters change
  useEffect(() => {
    dispatch(fetchProducts({ page: 1, limit: 20, category: selectedCategory, search: query }));
  }, [dispatch, selectedCategory, query]);

  // Load categories once
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Load wishlist when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated]);

  const loadMore = useCallback(() => {
    if (isLoading) return;
    if (!pagination?.hasNextPage) return;
    const nextPage = (pagination?.currentPage || 1) + 1;
    dispatch(fetchProducts({ page: nextPage, limit: 20, category: selectedCategory, search: query }));
  }, [dispatch, isLoading, pagination, selectedCategory, query]);

  const handleAddToCart = useCallback((product) => {
    dispatch(addToCart({ product, quantity: 1 }));
  }, [dispatch]);

  return (
    <View style={styles.container}>
      <Header
        title="Toko Online"
        subtitle={isAuthenticated ? `Halo, ${user?.name || user?.full_name || 'Pengguna'}` : 'Belanja hemat, produk berkualitas'}
        showBackButton={false}
        rightComponent={(
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/cart')}
              style={{ padding: SPACING.xs }}
              activeOpacity={0.7}
            >
              <Ionicons name="cart-outline" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (isAuthenticated) {
                  router.push('/(tabs)/profile');
                } else {
                  router.push('/auth/login');
                }
              }}
              style={{ padding: SPACING.xs }}
              activeOpacity={0.7}
            >
              <Ionicons name="person-circle-outline" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        )}
      />

      <View style={styles.searchContainer}>
        <SearchBar
          placeholder="Cari produk..."
          value={query}
          onChangeText={setQuery}
          onSearch={setQuery}
        />
      </View>

      {/* Kategori Chips in ListHeader to avoid overlap */}

      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        ListHeaderComponent={(
          Array.isArray(categories) && categories.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.categoriesContainer, { paddingTop: SPACING.sm }]}
            >
              <TouchableOpacity
                style={[styles.categoryChip, !selectedCategory && styles.categoryChipActive]}
                onPress={() => setSelectedCategory('')}
              >
                <Text style={[styles.categoryChipText, !selectedCategory && styles.categoryChipTextActive]}>Semua</Text>
              </TouchableOpacity>
              {categories.map((cat) => {
                const id = cat?.id ?? cat?.value ?? cat;
                const label = cat?.name ?? cat?.title ?? String(cat);
                const isActive = selectedCategory === id || selectedCategory === label;
                return (
                  <TouchableOpacity
                    key={String(id)}
                    style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                    onPress={() => setSelectedCategory(id)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null
        )}
        renderItem={({ item }) => {
          const isFav = Array.isArray(favorites) && favorites.includes(item.id);
          const handleToggleFavorite = (product) => {
            const pid = product?.id ?? item.id;
            // Optimistic UI update
            if (isFav) {
              dispatch(removeFromFavorites(pid));
              if (isAuthenticated) dispatch(removeFromWishlist(pid));
            } else {
              dispatch(addToFavorites(pid));
              if (isAuthenticated) dispatch(addToWishlist(pid));
            }
          };
          return (
            <ProductCard
              product={item}
              onPress={(p) => router.push(`/products/${p.id}`)}
              onAddToCart={() => handleAddToCart(item)}
              showFavorite
              onToggleFavorite={handleToggleFavorite}
              isFavorite={isFav}
              onCategoryPress={(cat) => setSelectedCategory(cat)}
              variant="compact"
              style={{ width: cardWidth }}
            />
          );
        }}
        onEndReachedThreshold={0.5}
        onEndReached={loadMore}
        ListFooterComponent={isLoading ? (
          <View style={{ padding: SPACING.md }}>
            <ActivityIndicator color={COLORS.primary} />
          </View>
        ) : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  categoriesContainer: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xs,
    marginBottom: SPACING.md,
  },
  categoryChip: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginRight: SPACING.xs,
    backgroundColor: 'transparent',
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  categoryChipTextActive: {
    color: COLORS.white,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
});