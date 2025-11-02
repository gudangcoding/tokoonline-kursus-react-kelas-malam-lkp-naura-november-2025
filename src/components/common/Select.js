import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { SPACING, COLORS, FONTS } from '../../constants/theme';

export default function Select({ label, options = [], value, onChange, placeholder = 'Pilih...', style }) {
  const [open, setOpen] = useState(false);

  const currentLabel = (() => {
    const opt = options.find((o) => String(o.value) === String(value));
    return opt ? opt.label : '';
  })();

  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={FONTS.caption}>{label}</Text> : null}
      <TouchableOpacity style={styles.selectBox} onPress={() => setOpen(true)}>
        <Text style={[FONTS.body, { color: currentLabel ? COLORS.text : COLORS.muted }]}>
          {currentLabel || placeholder}
        </Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={[FONTS.subtitle, { marginBottom: SPACING.sm }]}>{label || 'Pilih Opsi'}</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {options.map((opt) => (
                <TouchableOpacity
                  key={String(opt.value)}
                  style={styles.optionItem}
                  onPress={() => {
                    onChange?.(opt.value);
                    setOpen(false);
                  }}
                >
                  <Text style={FONTS.body}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setOpen(false)}>
              <Text style={[FONTS.body, { color: COLORS.primary }]}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: SPACING.sm },
  selectBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.m,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: SPACING.m,
  },
  optionItem: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    marginTop: SPACING.sm,
  },
});