const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function parseDueDate(dueDate: string): Date {
  // Handle YYYY-MM-DD as local end-of-day so timezone shifts don't mark today as overdue
  if (/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    const [y, m, d] = dueDate.split('-').map(Number);
    return new Date(y, m - 1, d, 23, 59, 59, 999);
  }
  return new Date(dueDate);
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(base: Date, days: number): Date {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function getDaysDifference(dueDate: string, now: Date = new Date()): number {
  const target = startOfDay(parseDueDate(dueDate));
  const today = startOfDay(now);
  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
}

export function formatShortDate(dateInput: string): string {
  const date = parseDueDate(dateInput);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(dateInput: string): string {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeDue(dueDate: string, now: Date = new Date()): string {
  const diff = getDaysDifference(dueDate, now);
  if (diff < -1) return `Overdue by ${Math.abs(diff)} days`;
  if (diff === -1) return 'Overdue by 1 day';
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff <= 14) return `Due in ${diff} days`;
  const weeks = Math.round(diff / 7);
  return `Due in ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
}

export function isPastDate(dueDate: string, now: Date = new Date()): boolean {
  return getDaysDifference(dueDate, now) < 0;
}
