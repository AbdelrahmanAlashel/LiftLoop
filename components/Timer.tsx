import { Pause, Play, RotateCcw } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { colors, spacing } from '@/constants/theme';

interface TimerProps {
  compact?: boolean;
}

export default function Timer({ compact }: TimerProps) {
  const [seconds, setSeconds] = useState(90);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const display = useMemo(() => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const remainingSeconds = (seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
  }, [seconds]);

  return (
    <AppCard style={[styles.card, compact && styles.compact]}>
      <View style={styles.header}>
        <Text style={styles.label}>Rest Timer</Text>
        <Text style={styles.time}>{display}</Text>
      </View>
      <View style={styles.presets}>
        {[60, 90, 120, 180].map((preset) => (
          <AppButton
            key={preset}
            title={`${preset}s`}
            variant="secondary"
            compact
            onPress={() => {
              setSeconds(preset);
              setRunning(true);
            }}
          />
        ))}
      </View>
      <View style={styles.controls}>
        <AppButton
          title={running ? 'Pause' : 'Start'}
          icon={running ? Pause : Play}
          compact
          onPress={() => setRunning((value) => !value)}
        />
        <AppButton
          title="Reset"
          icon={RotateCcw}
          variant="secondary"
          compact
          onPress={() => {
            setSeconds(90);
            setRunning(false);
          }}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  compact: {
    padding: spacing.md,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  time: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  controls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
