import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';

import EmptyState from '@/components/EmptyState';
import { colors, spacing } from '@/constants/theme';
import { ProgressPoint } from '@/types';

interface ProgressChartProps {
  title: string;
  data: ProgressPoint[];
  type?: 'line' | 'bar';
  emptyText?: string;
}

export default function ProgressChart({ title, data, type = 'line', emptyText = 'No progress yet.' }: ProgressChartProps) {
  const cleanData = data.filter((point) => Number.isFinite(point.value));
  const width = Math.min(Dimensions.get('window').width - 48, 520);
  if (!cleanData.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <EmptyState title={emptyText} />
      </View>
    );
  }
  const chartData = {
    labels: cleanData.map((point) => point.label),
    datasets: [{ data: cleanData.map((point) => Number(point.value.toFixed(1))) }],
  };
  const chartConfig = {
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    color: (opacity = 1) => `rgba(49, 245, 142, ${opacity})`,
    decimalPlaces: 0,
    labelColor: (opacity = 1) => `rgba(157, 177, 173, ${opacity})`,
    propsForDots: { r: '4', strokeWidth: '2', stroke: colors.accent },
    propsForBackgroundLines: { stroke: colors.border },
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {type === 'bar' ? (
        <BarChart
          data={chartData}
          width={width}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={chartConfig}
          fromZero
          style={styles.chart}
        />
      ) : (
        <LineChart
          data={chartData}
          width={width}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={chartConfig}
          fromZero
          bezier
          style={styles.chart}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  chart: {
    borderRadius: 8,
    marginLeft: -14,
  },
});
