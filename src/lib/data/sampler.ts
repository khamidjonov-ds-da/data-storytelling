const MAX_ROWS = 50000;

export function sampleData<T>(data: T[], maxRows: number = MAX_ROWS): { sampled: T[]; isSampled: boolean } {
  if (data.length <= maxRows) {
    return { sampled: data, isSampled: false };
  }

  const sampleRate = maxRows / data.length;
  const sampled: T[] = [];

  for (let i = 0; i < data.length && sampled.length < maxRows; i++) {
    if (Math.random() < sampleRate || sampled.length < maxRows * 0.1) {
      sampled.push(data[i]);
    }
  }

  while (sampled.length < maxRows && sampled.length < data.length) {
    const randomIndex = Math.floor(Math.random() * data.length);
    sampled.push(data[randomIndex]);
  }

  return { sampled: sampled.slice(0, maxRows), isSampled: true };
}

export function stratifiedSample<T extends Record<string, unknown>>(
  data: T[],
  stratifyColumn: string,
  maxRows: number = MAX_ROWS
): { sampled: T[]; isSampled: boolean } {
  if (data.length <= maxRows) {
    return { sampled: data, isSampled: false };
  }

  const groups = new Map<string, T[]>();
  for (const row of data) {
    const key = String(row[stratifyColumn] ?? 'null');
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(row);
  }

  const sampleRate = maxRows / data.length;
  const sampled: T[] = [];

  for (const [, groupData] of groups) {
    const groupSampleSize = Math.max(1, Math.round(groupData.length * sampleRate));
    const shuffled = [...groupData].sort(() => Math.random() - 0.5);
    sampled.push(...shuffled.slice(0, groupSampleSize));
  }

  if (sampled.length > maxRows) {
    return { sampled: sampled.slice(0, maxRows), isSampled: true };
  }

  return { sampled, isSampled: true };
}
