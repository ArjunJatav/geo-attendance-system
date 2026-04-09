import React from 'react';
import {StyleSheet, View, ViewProps} from 'react-native';
import {COLORS} from '../theme/colors';

type AppCardProps = ViewProps;

export function AppCard({style, ...rest}: AppCardProps): React.JSX.Element {
  return <View style={[styles.card, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
});
