import { router, useFocusEffect } from 'expo-router';
import {
  Activity,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  Flame,
  Repeat,
  Target,
  Trophy,
  Wrench,
} from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import EmptyState from '@/components/EmptyState';
import Screen from '@/components/Screen';
import StatCard from '@/components/StatCard';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { getDashboardStats } from '@/services/analyticsService';
import { DashboardStats } from '@/types';
import { formatWeight } from '@/utils/calculations';
import { formatShortDate } from '@/utils/dates';

export default function HomeScreen() {
  const { profile } = useApp();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    setStats(await getDashboardStats());
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen refreshing={refreshing} onRefresh={load}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>LiftLoop</Text>
          <Text style={styles.title}>Welcome{profile?.name ? `, ${profile.name}` : ''}</Text>
          <Text style={styles.subtitle}>Lift. Log. Loop. Progress.</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <AppButton title="Start Workout" icon={Dumbbell} onPress={() => router.push('/workout/active')} style={styles.actionButton} />
        <AppButton
          title="Repeat Last"
          icon={Repeat}
          variant="secondary"
          onPress={() =>
            stats?.lastWorkoutId ? router.push({ pathname: '/workout/active', params: { workoutId: stats.lastWorkoutId } }) : null
          }
          style={styles.actionButton}
        />
      </View>

      <View style={styles.statGrid}>
        <StatCard label="Workouts this week" value={stats?.weeklyWorkoutCount ?? 0} icon={CalendarDays} />
        <StatCard label="Workout streak" value={`${stats?.workoutStreak ?? 0}d`} icon={Flame} accent={colors.warning} />
        <StatCard
          label="Volume this week"
          value={formatWeight(stats?.weeklyVolume ?? 0, profile?.weightUnit ?? 'kg')}
          icon={Activity}
          accent={colors.accentBlue}
        />
      </View>

      <AppCard style={styles.insightCard}>
        <Text style={styles.sectionTitle}>Smart Insight</Text>
        <Text style={styles.insightText}>{stats?.insight ?? 'Loading your training loop.'}</Text>
        {stats?.recentMuscles.length ? (
          <Text style={styles.meta}>Recently trained: {stats.recentMuscles.join(', ')}</Text>
        ) : (
          <Text style={styles.meta}>Recently trained muscle groups will appear here.</Text>
        )}
      </AppCard>

      <AppCard style={styles.recordsCard}>
        <Text style={styles.sectionTitle}>Latest Personal Records</Text>
        {stats?.latestRecords.length ? (
          stats.latestRecords.map((record) => (
            <View key={record.id} style={styles.recordRow}>
              <Trophy color={colors.warning} size={18} />
              <View style={styles.recordText}>
                <Text style={styles.recordTitle}>{record.exerciseName}</Text>
                <Text style={styles.meta}>
                  {record.type.replaceAll('_', ' ')} • {record.value.toFixed(1)} • {formatShortDate(record.createdAt)}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <EmptyState title="No records yet" message="Finish a workout to start collecting PRs." icon={Trophy} />
        )}
      </AppCard>

      <Text style={styles.sectionTitle}>Quick Access</Text>
      <View style={styles.quickGrid}>
        <QuickCard label="Workout History" icon={ClipboardList} onPress={() => router.push('/(tabs)/workouts')} />
        <QuickCard label="Progress" icon={Activity} onPress={() => router.push('/(tabs)/progress')} />
        <QuickCard label="Exercise Library" icon={BookOpen} onPress={() => router.push('/(tabs)/library')} />
        <QuickCard label="Tools" icon={Wrench} onPress={() => router.push('/(tabs)/tools')} />
        <QuickCard label="Templates" icon={Repeat} onPress={() => router.push('/templates')} />
        <QuickCard label="Goals" icon={Target} onPress={() => router.push('/goals')} />
      </View>
    </Screen>
  );
}

function QuickCard({
  label,
  icon: Icon,
  onPress,
}: {
  label: string;
  icon: React.ComponentType<{ color: string; size: number }>;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}>
      <Icon color={colors.accent} size={22} />
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: typography.h2,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    minWidth: 150,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  insightCard: {
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  insightText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 24,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    textTransform: 'capitalize',
  },
  recordsCard: {
    gap: spacing.md,
  },
  recordRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  recordText: {
    flex: 1,
  },
  recordTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacing.sm,
    minHeight: 96,
    justifyContent: 'center',
    padding: spacing.md,
  },
  quickLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
