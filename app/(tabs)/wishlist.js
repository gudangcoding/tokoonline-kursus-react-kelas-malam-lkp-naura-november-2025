import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Header, Card } from '../../src/components/common';
import { SPACING, COLORS, FONTS } from '../../src/constants/theme';

export default function WishlistScreen() {
  const wishlist = [];
  return (
    <View style={styles.container}>
      <Header title="Wishlist" showBackButton={false} />
      <View style={{ padding: SPACING.m }}>
        {wishlist.length === 0 ? (
          <Card>
            <View style={{ padding: SPACING.m }}>
              <Text style={FONTS.body}>Belum ada item favorit.</Text>
            </View>
          </Card>
        ) : (
          <FlatList data={wishlist} renderItem={() => null} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
});