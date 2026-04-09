import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {COLORS} from '../theme/colors';

type PrimaryButtonProps = {
  label: string;
  disabled?: boolean;
  onPress: () => void;
};

export function PrimaryButton({
  label,
  disabled = false,
  onPress,
}: PrimaryButtonProps): React.JSX.Element {
  return (
    <Pressable
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  buttonDisabled: {
    backgroundColor: COLORS.disabled,
  },
  buttonText: {
    color: COLORS.primaryText,
    fontSize: 15,
    fontWeight: '700',
  },
});
