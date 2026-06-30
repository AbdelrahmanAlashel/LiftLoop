import { ComponentType } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { LucideProps } from 'lucide-react-native';

import { colors, radius, spacing } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface AppButtonProps extends PressableProps {
  title: string;
  icon?: ComponentType<LucideProps>;
  variant?: Variant;
  loading?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export default function AppButton({
  title,
  icon: Icon,
  variant = 'primary',
  loading,
  compact,
  style,
  textStyle,
  disabled,
  ...props
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        compact && styles.compact,
        (pressed || disabled) && styles.pressed,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.black : colors.accent} />
      ) : (
        <View style={styles.content}>
          {Icon ? <Icon size={compact ? 16 : 18} color={variant === 'primary' ? colors.black : colors.text} /> : null}
          <Text style={[styles.text, variant === 'primary' && styles.primaryText, compact && styles.compactText, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: radius.sm,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  text: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  compactText: {
    fontSize: 13,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  primaryText: {
    color: colors.black,
  },
  secondary: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: colors.danger,
  },
  pressed: {
    opacity: 0.72,
  },
});
