export function nowIso() {
  return new Date().toISOString();
}

export function startOfWeek(date = new Date()) {
  const result = new Date(date);
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1);
  result.setDate(diff);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function dateKey(value: string | Date) {
  return new Date(value).toISOString().slice(0, 10);
}

export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

export function formatLongDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function daysBetween(a: string | Date, b: string | Date) {
  const first = new Date(dateKey(a)).getTime();
  const second = new Date(dateKey(b)).getTime();
  return Math.round((second - first) / 86400000);
}
