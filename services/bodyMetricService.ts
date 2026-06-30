import { getDatabase } from '@/db/database';
import { BodyMetric } from '@/types';
import { mapBodyMetric, Row } from '@/services/mappers';
import { dateKey } from '@/utils/dates';

export async function getBodyMetrics() {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>('SELECT * FROM body_metrics ORDER BY date ASC');
  return rows.map(mapBodyMetric);
}

export async function getLatestBodyMetric() {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>('SELECT * FROM body_metrics ORDER BY date DESC LIMIT 1');
  return row ? mapBodyMetric(row) : null;
}

export async function addBodyMetric(input: {
  bodyWeight: number;
  height?: number | null;
  notes?: string;
  date?: string;
}) {
  const db = await getDatabase();
  const result = await db.runAsync('INSERT INTO body_metrics (date, body_weight, height, notes) VALUES (?, ?, ?, ?)', [
    input.date ?? dateKey(new Date()),
    input.bodyWeight,
    input.height ?? null,
    input.notes ?? '',
  ]);
  const row = await db.getFirstAsync<Row>('SELECT * FROM body_metrics WHERE id = ?', [result.lastInsertRowId]);
  return row ? mapBodyMetric(row) : null;
}

export async function deleteBodyMetric(id: number) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM body_metrics WHERE id = ?', [id]);
}

export function latestHeight(metrics: BodyMetric[]) {
  return [...metrics].reverse().find((metric) => metric.height)?.height ?? null;
}
