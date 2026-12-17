export const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function recordTimestamp(value) {
  if (!value) return NaN;
  const timestamp = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value.replace(" ", "T")}Z`;
  return Date.parse(timestamp);
}

export function calendarDateRange(from, through) {
  const rangeStart = from ? Date.parse(`${from}T00:00:00`) : -Infinity;
  const lastDay = through ? new Date(`${through}T00:00:00`) : null;
  const rangeEnd = lastDay ? lastDay.setDate(lastDay.getDate() + 1) : Infinity;
  const invalidRange = Number.isNaN(rangeStart) || Number.isNaN(rangeEnd) || rangeStart >= rangeEnd;

  return { rangeStart, rangeEnd, invalidRange };
}
