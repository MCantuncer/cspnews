import type { InterfaceLanguage } from './evidence.js';

/** All times on the site are Istanbul times, whatever the reader's device says. */
export const TIME_ZONE = 'Europe/Istanbul';

const locale = (language: InterfaceLanguage) => (language === 'tr' ? 'tr-TR' : 'en-GB');

/** "18:30". */
export function formatTime(iso: string, language: InterfaceLanguage): string {
  return new Intl.DateTimeFormat(locale(language), {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** "24 Jul" / "24 Tem", for a calendar date (`yyyy-mm-dd`). */
export function formatShortDate(date: string, language: InterfaceLanguage): string {
  return new Intl.DateTimeFormat(locale(language), {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replace('.', '');
}

/** "Wednesday 11 November" / "11 Kasım Çarşamba". */
export function formatLongDate(iso: string, language: InterfaceLanguage): string {
  return new Intl.DateTimeFormat(locale(language), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** "Saturday" / "Cumartesi", in Istanbul time. */
export function formatWeekday(iso: string, language: InterfaceLanguage): string {
  return new Intl.DateTimeFormat(locale(language), {
    weekday: 'long',
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

const SHORT_WEEKDAYS: Record<InterfaceLanguage, readonly string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  tr: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
};

/** "Sat" / "Cmt": a short name that stays unique for each day in both languages. */
export function formatShortWeekday(iso: string, language: InterfaceLanguage): string {
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: TIME_ZONE }).format(
    new Date(iso),
  );
  const index = SHORT_WEEKDAYS.en.indexOf(day);
  return SHORT_WEEKDAYS[language][index] ?? day;
}

/** "Saturday 22:30" / "Cumartesi 22:30". */
export function formatWeekdayTime(iso: string, language: InterfaceLanguage): string {
  return `${formatWeekday(iso, language)} ${formatTime(iso, language)}`;
}
