import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { Header, Card, Button, Input, Select } from '../../src/components/common';
import { SPACING, COLORS, FONTS } from '../../src/constants/theme';
import { formatCurrency } from '../../src/utils/helpers';
import { loadCartFromStorage } from '../../src/store/slices/cartSlice';
import * as Linking from 'expo-linking';
import { apiService } from '../../src/services/api';

export default function PaymentScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { items, totalItems, totalPrice } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth || {});
  const [isProcessing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [courier, setCourier] = useState(''); // e.g., jne, tiki, pos
  const [shippingService, setShippingService] = useState(''); // e.g., REG, YES
  const [originProvinceId, setOriginProvinceId] = useState('');
  const [originCityId, setOriginCityId] = useState('');
  const [destinationProvinceId, setDestinationProvinceId] = useState('');
  const [destinationCityId, setDestinationCityId] = useState('');
  const [provinces, setProvinces] = useState([]);
  const [originCities, setOriginCities] = useState([]);
  const [destinationCities, setDestinationCities] = useState([]);

  useEffect(() => {
    if (!items || items.length === 0) {
      dispatch(loadCartFromStorage());
    }
  }, [dispatch]);

  // Load provinces for selects
  useEffect(() => {
    (async () => {
      try {
        const res = await apiService.get('shipping/provinces');
        const list = res?.data?.data || [];
        setProvinces(list.map((p) => ({ label: p.name, value: String(p.id) })));
      } catch (e) {
        // ignore silently
      }
    })();
  }, []);

  // When province changes, load cities
  useEffect(() => {
    (async () => {
      if (!originProvinceId) { setOriginCities([]); setOriginCityId(''); return; }
      try {
        const res = await apiService.get('shipping/cities', { params: { province_id: originProvinceId } });
        const list = res?.data?.data || [];
        setOriginCities(list.map((c) => ({ label: c.name, value: String(c.id) })));
        setOriginCityId('');
      } catch (e) { /* no-op */ }
    })();
  }, [originProvinceId]);

  useEffect(() => {
    (async () => {
      if (!destinationProvinceId) { setDestinationCities([]); setDestinationCityId(''); return; }
      try {
        const res = await apiService.get('shipping/cities', { params: { province_id: destinationProvinceId } });
        const list = res?.data?.data || [];
        setDestinationCities(list.map((c) => ({ label: c.name, value: String(c.id) })));
        setDestinationCityId('');
      } catch (e) { /* no-op */ }
    })();
  }, [destinationProvinceId]);

  const handleConfirm = useCallback(async () => {
    try {
      setErrorMsg('');
      setProcessing(true);
      if (!items || items.length === 0) {
        setErrorMsg('Keranjang kosong. Tambahkan produk terlebih dahulu.');
        setProcessing(false);
        return;
      }
      const orderItems = items.map((it) => ({
        product_id: it.product?.id,
        quantity: it.quantity,
        unit_price: it.selectedVariant?.price || it.product?.price || 0,
        variant: it.selectedVariant || null,
      }));
      const orderPayload = {
        items: orderItems,
        total: totalPrice,
        payment_method: 'midtrans',
        customer_id: user?.id,
      };
      // Tambahkan field pengiriman jika diisi
      if (courier) orderPayload.courier = courier.trim().toLowerCase();
      if (shippingService) orderPayload.shipping_service = shippingService.trim().toUpperCase();
      if (originCityId) orderPayload.origin_city_id = parseInt(originCityId, 10);
      if (destinationCityId) orderPayload.recipient_city_id = parseInt(destinationCityId, 10);
      const res = await apiService.orders.create(orderPayload);
      const data = res?.data || {};
      const redirectUrl = data.redirect_url
        || data.snap_url
        || data.payment_url
        || data?.snap?.redirect_url
        || data?.transaction?.redirect_url
        || data?.data?.redirect_url;
      if (redirectUrl) {
        if (Platform.OS === 'web') {
          try { window.open(redirectUrl, '_blank'); } catch { router.push(redirectUrl); }
        } else {
          await Linking.openURL(redirectUrl);
        }
      } else {
        setErrorMsg('Tidak menemukan URL pembayaran Midtrans di respons.');
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Gagal memproses pembayaran');
    } finally {
      setProcessing(false);
    }
  }, [items, totalPrice, user, router, courier, shippingService, originCityId, destinationCityId]);

  return (
    <View style={styles.container}>
      <Header title="Pembayaran" showBack onBack={() => router.back()} />
      <View style={{ padding: SPACING.m }}>
        <Card>
          <View style={{ padding: SPACING.m }}>
            <Text style={FONTS.subtitle}>Ringkasan Belanja</Text>
            <View style={{ marginTop: SPACING.sm }}>
              {Array.isArray(items) && items.length > 0 ? (
                <View>
                  {items.map((item) => {
                    const name = item.product?.name || 'Produk';
                    const qty = item.quantity || 1;
                    const price = item.selectedVariant?.price || item.product?.price || 0;
                    return (
                      <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.xs }}>
                        <Text style={FONTS.body}>{name} x{qty}</Text>
                        <Text style={FONTS.body}>{formatCurrency(price * qty)}</Text>
                      </View>
                    );
                  })}
                  <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.sm }} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={FONTS.subtitle}>Total ({totalItems} item)</Text>
                    <Text style={[FONTS.subtitle, { color: COLORS.primary }]}>{formatCurrency(totalPrice)}</Text>
                  </View>
                  <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.sm }} />
                  <Text style={[FONTS.subtitle, { marginBottom: SPACING.sm }]}>Pengiriman</Text>
                  <Select
                    label="Kurir"
                    options={[
                      { label: 'JNE', value: 'jne' },
                      { label: 'TIKI', value: 'tiki' },
                      { label: 'POS', value: 'pos' },
                    ]}
                    value={courier}
                    onChange={setCourier}
                    style={{ marginBottom: SPACING.sm }}
                  />
                  <Input
                    label="Layanan (REG/YES/EXPRESS)"
                    placeholder="REG"
                    value={shippingService}
                    onChangeText={setShippingService}
                    style={{ marginBottom: SPACING.sm }}
                  />
                  <Select
                    label="Provinsi Asal"
                    options={provinces}
                    value={originProvinceId}
                    onChange={setOriginProvinceId}
                    style={{ marginBottom: SPACING.sm }}
                  />
                  <Select
                    label="Kota/Kabupaten Asal"
                    options={originCities}
                    value={originCityId}
                    onChange={setOriginCityId}
                    style={{ marginBottom: SPACING.sm }}
                  />
                  <Select
                    label="Provinsi Tujuan"
                    options={provinces}
                    value={destinationProvinceId}
                    onChange={setDestinationProvinceId}
                    style={{ marginBottom: SPACING.sm }}
                  />
                  <Select
                    label="Kota/Kabupaten Tujuan"
                    options={destinationCities}
                    value={destinationCityId}
                    onChange={setDestinationCityId}
                    style={{ marginBottom: SPACING.sm }}
                  />
                </View>
              ) : (
                <Text style={FONTS.body}>Keranjang kosong. Silakan pilih produk terlebih dahulu.</Text>
              )}
            </View>
            {errorMsg ? (
              <Text style={[FONTS.caption, { color: COLORS.danger, marginTop: SPACING.sm }]}>{errorMsg}</Text>
            ) : null}
            <View style={{ marginTop: SPACING.m }}>
              <Button label={isProcessing ? 'Memproses...' : 'Konfirmasi'} disabled={isProcessing} onPress={handleConfirm} />
            </View>
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
});