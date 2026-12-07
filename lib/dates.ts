// Calendar dates as written in front matter (YYYY-MM-DD), never through Date,
// so a post dated in Central time never shifts a day (spec 0001, "Showing a post").

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return leap ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/** True when text is YYYY-MM-DD and names a real calendar day. */
export function isCalendarDate(text: string): boolean {
  const match = DATE_PATTERN.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  return day <= daysInMonth(year, month);
}

/** "2026-12-07" → "December 7, 2026". Throws on anything that is not a real day. */
export function formatDate(text: string): string {
  if (!isCalendarDate(text)) throw new Error(`not a YYYY-MM-DD calendar date: "${text}"`);
  const [year, month, day] = text.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
