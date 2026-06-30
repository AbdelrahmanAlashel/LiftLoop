import { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LucideProps } from 'lucide-react-native';

import AppCard from '@/components/AppCard';
import { colors, spacing } from '@/constants/theme';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ComponentType<LucideProps>;
  accent?: string;
}

export default function StatCard({ label, value, icon: Icon, accent = colors.accent }: StatCardProps) {
  return (
    <AppCard style={styles.card}>
      <View style={[styles.icon, { backgroundColor: `${accent}22` }]}>
        {Icon ? <Icon color={accent} size={18} /> : null}
      </View>
      <Text numberOfLines={1} style={styles.value}>
        {value}
      </Text>
      <Text numberOfLines={2} style={styles.label}>
        {label}
      </Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    gap: spacing.sm,
  },
  icon: {
    alignItems: 'center',
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
});
