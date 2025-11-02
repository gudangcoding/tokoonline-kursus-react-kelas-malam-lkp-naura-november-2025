import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { Header, Card, Button } from '../../src/components/common';
import { SPACING, COLORS, TYPOGRAPHY } from '../../src/constants/theme';
import { fetchProductDetail } from '../../src/store/slices/productSlice';
import { addToCart } from '../../src/store/slices/cartSlice';
import { cartStorage } from '../../src/utils/storage';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const { selectedProduct, isLoadingDetail } = useSelector((state) => state.products);

  const placeholderImage = useMemo(() => require('../../assets/icon.png'), []);
  const [imageSource, setImageSource] = useState(null);

  useEffect(() => {
    if (selectedProduct) {
      const candidate = selectedProduct.image;
      const src = typeof candidate === 'string' ? { uri: candidate } : (candidate || placeholderImage);
      setImageSource(src);
    }
  }, [selectedProduct, placeholderImage]);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductDetail(id));
    }
  }, [id, dispatch]);

  const handleAddToCart = React.useCallback(async () => {
    if (selectedProduct) {
      // Tambah ke keranjang (Redux + AsyncStorage via cartSlice)
      dispatch(addToCart({ product: selectedProduct, quantity: 1 }));
      // Pastikan data tersimpan ke AsyncStorage sebelum checkout
      try {
        await cartStorage.getCartData();
      } catch {}
      // Navigasi ke halaman pembayaran/checkout
      router.push('/payment');
    }
  }, [dispatch, selectedProduct, router]);

  return (
    <View style={styles.container}>
      <Header title="Detail Produk" showBackButton onLeftPress={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: SPACING.m }}>
        {isLoadingDetail ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : selectedProduct ? (
          <Card>
            <View style={{ padding: SPACING.m }}>
              <Image
                source={imageSource || placeholderImage}
                style={{ width: '100%', height: 200, borderRadius: 8, marginBottom: SPACING.m }}
                resizeMode="cover"
                onError={() => setImageSource(placeholderImage)}
              />
              <Text style={styles.name}>{selectedProduct.name}</Text>
              <Text style={styles.category}>{selectedProduct.category}</Text>
              <Text style={styles.price}>Rp {selectedProduct.price}</Text>
              <View style={{ marginTop: SPACING.m }}>
                <Button label="Tambah ke Keranjang" onPress={handleAddToCart} />
              </View>
            </View>
          </Card>
        ) : (
          <Text>Tidak ada data produk.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  name: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  category: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  price: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.primary,
  },
});