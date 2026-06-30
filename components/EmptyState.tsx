import { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LucideProps } from 'lucide-react-native';

import AppButton from '@/components/AppButton';
import { colors, spacing } from '@/constants/theme';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: ComponentType<LucideProps>;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ title, message, icon: Icon, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {Icon ? (
        <View style={styles.icon}>
          <Icon color={colors.accent} size={26} />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? <AppButton title={actionLabel} onPress={onAction} compact /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderRadius: 8,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
