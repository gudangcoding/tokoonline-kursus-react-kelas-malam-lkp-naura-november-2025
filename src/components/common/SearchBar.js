import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { debounce } from '../../utils/helpers';

const SearchBar = ({
  placeholder = 'Cari produk...',
  value,
  onChangeText,
  onSearch,
  onClear,
  onFocus,
  onBlur,
  autoFocus = false,
  showClearButton = true,
  debounceDelay = 300,
  style = {},
  inputStyle = {},
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [searchValue, setSearchValue] = useState(value || '');

  // Debounced search function
  const debouncedSearch = debounce((text) => {
    if (onSearch) {
      onSearch(text);
    }
  }, debounceDelay);

  useEffect(() => {
    if (value !== undefined) {
      setSearchValue(value);
    }
  }, [value]);

  const handleChangeText = (text) => {
    setSearchValue(text);
    
    if (onChangeText) {
      onChangeText(text);
    }
    
    // Trigger debounced search
    debouncedSearch(text);
  };

  const handleClear = () => {
    setSearchValue('');
    
    if (onChangeText) {
      onChangeText('');
    }
    
    if (onClear) {
      onClear();
    }
    
    if (onSearch) {
      onSearch('');
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (onFocus) {
      onFocus();
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (onBlur) {
      onBlur();
    }
  };

  return (
    <View style={[
      styles.container,
      {
        borderColor: isFocused ? COLORS.primary : COLORS.gray300,
      },
      style
    ]}>
      <Ionicons
        name="search"
        size={20}
        color={COLORS.gray400}
        style={styles.searchIcon}
      />
      
      <TextInput
        style={[styles.input, inputStyle]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.gray400}
        value={searchValue}
        onChangeText={handleChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={() => onSearch && onSearch(searchValue)}
        {...props}
      />
      
      {showClearButton && searchValue.length > 0 && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={handleClear}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name="close-circle"
            size={20}
            color={COLORS.gray400}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    minHeight: 48,
  },
  
  searchIcon: {
    marginRight: SPACING.sm,
  },
  
  input: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
  },
  
  clearButton: {
    marginLeft: SPACING.sm,
    padding: SPACING.xs,
  },
});

export default SearchBar;