import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { Header, Card, Button } from '../../src/components/common';
import { SPACING, COLORS, FONTS } from '../../src/constants/theme';
import { updateQuantity, removeFromCart } from '../../src/store/slices/cartSlice';
import { formatCurrency } from '../../src/utils/helpers';

export default function CartScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { items, totalItems, totalPrice } = useSelector((state) => state.cart);

  const increase = (item) => {
    dispatch(updateQuantity({ itemId: item.id, quantity: item.quantity + 1 }));
  };
  const decrease = (item) => {
    dispatch(updateQuantity({ itemId: item.id, quantity: item.quantity - 1 }));
  };
  const remove = (itemId) => {
    dispatch(removeFromCart(itemId));
  };

  return (
    <View style={styles.container}>
      <Header title="Keranjang" showBackButton={false} />
      <View style={{ padding: SPACING.m }}>
        <Card>
          <View style={{ padding: SPACING.m }}>
            {(!items || items.length === 0) ? (
              <Text style={FONTS.body}>Keranjang Anda kosong.</Text>
            ) : (
              <FlatList
                data={items}
                keyExtractor={(item) => String(item.id)}
                ItemSeparatorComponent={() => (
                  <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.sm }} />
                )}
                renderItem={({ item }) => {
                  const name = item.product?.name || 'Produk';
                  const variantLabel = item.selectedVariant?.name || item.selectedVariant?.label || null;
                  const unitPrice = item.selectedVariant?.price || item.product?.price || 0;
                  const subtotal = unitPrice * item.quantity;
                  return (
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <View style={{ flex: 1, paddingRight: SPACING.sm }}>
                        <Text style={FONTS.subtitle}>{name}</Text>
                        {variantLabel && (
                          <Text style={[FONTS.caption, { color: COLORS.textSecondary }]}>Varian: {variantLabel}</Text>
                        )}
                        <Text style={[FONTS.body, { marginTop: 4 }]}>Harga: {formatCurrency(unitPrice)}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => decrease(item)} style={styles.qtyButton} activeOpacity={0.7}>
                          <Ionicons name="remove" size={18} color={COLORS.textPrimary} />
                        </TouchableOpacity>
                        <Text style={[FONTS.subtitle, { minWidth: 28, textAlign: 'center' }]}>{item.quantity}</Text>
                        <TouchableOpacity onPress={() => increase(item)} style={styles.qtyButton} activeOpacity={0.7}>
                          <Ionicons name="add" size={18} color={COLORS.textPrimary} />
                        </TouchableOpacity>
                      </View>
                      <View style={{ minWidth: 100, alignItems: 'flex-end', paddingLeft: SPACING.sm }}>
                        <Text style={[FONTS.subtitle, { color: COLORS.primary }]}>{formatCurrency(subtotal)}</Text>
                        <TouchableOpacity onPress={() => remove(item.id)} style={{ marginTop: 4 }} activeOpacity={0.7}>
                          <Text style={[FONTS.caption, { color: COLORS.danger }]}>Hapus</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                }}
                ListFooterComponent={(
                  <View style={{ marginTop: SPACING.m }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm }}>
                      <Text style={FONTS.subtitle}>Total ({totalItems} item)</Text>
                      <Text style={[FONTS.subtitle, { color: COLORS.primary }]}>{formatCurrency(totalPrice)}</Text>
                    </View>
                    <Button label="Bayar Sekarang" onPress={() => router.push('/payment')} />
                  </View>
                )}
              />
            )}
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  qtyButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginHorizontal: 6,
    backgroundColor: COLORS.card,
  },
});