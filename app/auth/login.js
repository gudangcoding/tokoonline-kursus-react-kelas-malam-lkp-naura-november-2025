import React, { useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch } from '../../src/hooks/redux';
import { useAuth } from '../../src/hooks/redux';
import { loginUser, clearError } from '../../src/store/slices/authSlice';
import { Header } from '../../src/components/common';
import LoginForm from '../../src/components/forms/LoginForm';
import { COLORS, SPACING } from '../../src/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, isAuthenticated, error } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (error) {
      Alert.alert('Login Gagal', error, [
        { text: 'OK', onPress: () => dispatch(clearError()) },
      ]);
    }
  }, [error]);

  const handleSubmit = (form) => {
    dispatch(loginUser({ email: form.email, password: form.password }))
      .unwrap()
      .then(() => {
        router.replace('/');
      })
      .catch((e) => {
        // Error akan ditangani oleh effect di atas, tetapi kita bisa log di sini
        console.log('Login error:', e);
      });
  };

  return (
    <View style={styles.container}>
      <Header title="Masuk" showBackButton onLeftPress={() => router.back()} />
      <View style={styles.content}>
        <LoginForm onSubmit={handleSubmit} loading={isLoading} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
});