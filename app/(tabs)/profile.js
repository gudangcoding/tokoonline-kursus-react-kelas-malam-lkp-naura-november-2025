import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Header, Card, Button } from '../../src/components/common';
import { SPACING, COLORS, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/hooks/redux';

export default function ProfileScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  const name = user?.name || user?.full_name || '-';
  const email = user?.email || '-';

  return (
    <View style={styles.container}>
      <Header title="Profil" showBackButton={false} />
      <View style={{ padding: SPACING.m }}>
        <Card>
          <View style={{ padding: SPACING.m }}>
            <Text style={TYPOGRAPHY.h4}>Informasi Akun</Text>
            <Text style={[TYPOGRAPHY.body, { marginTop: 8 }]}>Nama: {name}</Text>
            <Text style={[TYPOGRAPHY.body, { marginTop: 4 }]}>Email: {email}</Text>

            {!isAuthenticated && (
              <View style={{ marginTop: SPACING.m }}>
                <Button label="Masuk" onPress={() => router.push('/auth/login')} />
              </View>
            )}
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});