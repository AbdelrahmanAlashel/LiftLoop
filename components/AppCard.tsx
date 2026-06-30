import { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, shadow, spacing } from '@/constants/theme';

interface AppCardProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  muted?: boolean;
}

export default function AppCard({ children, style, muted }: AppCardProps) {
  return <View style={[styles.card, muted && styles.muted, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    ...shadow,
  },
  muted: {
    backgroundColor: colors.surfaceAlt,
  },
});
