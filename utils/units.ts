import { WeightUnit } from '@/types';
import { convertWeight } from '@/utils/calculations';

export function normalizeWeightForStorage(value: number, unit: WeightUnit) {
  return unit === 'kg' ? value : convertWeight(value, 'lb', 'kg');
}

export function displayStoredWeight(valueKg: number, unit: WeightUnit) {
  return unit === 'kg' ? valueKg : convertWeight(valueKg, 'kg', 'lb');
}

export function parseNumber(value: string) {
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}
