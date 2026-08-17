/**
 * Shared statistics mapping utilities.
 */

/**
 * Builds a chronological map of N days with default counts of 0
 * and populates it with values from raw DB results.
 */
export function fillDaysMap(
  days: number,
  rawData: { day: string; count: number }[]
): { date: string; count: number }[] {
  const dayMap: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap[key] = 0;
  }
  for (const row of rawData) {
    if (row.day in dayMap) dayMap[row.day] = row.count;
  }
  return Object.entries(dayMap).map(([date, count]) => ({ date, count }));
}
