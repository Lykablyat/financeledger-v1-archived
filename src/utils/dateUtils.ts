export const getTodayString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getMonthYearString = (dateInput?: string | Date): string => {
  const d = dateInput ? (typeof dateInput === 'string' ? new Date(dateInput) : dateInput) : new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

export const formatDisplayDate = (dateStr: string, language: 'en' | 'tr' = 'en'): string => {
  if (!dateStr) return '';
  const today = getTodayString();
  
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const locale = language === 'tr' ? 'tr-TR' : 'en-US';

  if (dateStr === today) {
    const dayMonth = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    return language === 'tr' ? `Bugün, ${dayMonth}` : `Today, ${dayMonth}`;
  }

  // Check yesterday
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  
  if (dateStr === yesterdayStr) {
    const dayMonth = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    return language === 'tr' ? `Dün, ${dayMonth}` : `Yesterday, ${dayMonth}`;
  }

  return date.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
};

export const formatMonthDisplay = (monthYearStr: string, language: 'en' | 'tr' = 'en'): string => {
  if (!monthYearStr) return '';
  const [y, m] = monthYearStr.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const locale = language === 'tr' ? 'tr-TR' : 'en-US';
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
};

/**
 * Returns total days in a given year and month (1-indexed: 1 = Jan, 12 = Dec)
 */
export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

/**
 * Clamps anchorDay to the target year/month's maximum days
 */
export const getProjectedDateForDay = (year: number, month: number, anchorDay: number): string => {
  const maxDays = getDaysInMonth(year, month);
  const clampedDay = Math.min(anchorDay, maxDays);
  const yearStr = String(year);
  const monthStr = String(month).padStart(2, '0');
  const dayStr = String(clampedDay).padStart(2, '0');
  return `${yearStr}-${monthStr}-${dayStr}`;
};

/**
 * Real-world banking installment date calculator with anchor-day clamping.
 * Retains the initial start day as an anchorDay and clamps to Math.min(anchorDay, daysInMonth(targetYear, targetMonth)).
 * Correctly sets Jan 31 -> Feb 28 (or 29) -> Mar 31 -> Apr 30 -> May 31.
 */
export const addMonthsWithAnchorDay = (startDateStr: string, monthsToAdd: number): string => {
  const [startYear, startMonth, anchorDay] = startDateStr.split('-').map(Number);
  
  // Total 0-indexed months since year 0
  const totalMonths = (startYear * 12 + (startMonth - 1)) + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1; // 1-indexed (1-12)
  
  return getProjectedDateForDay(targetYear, targetMonth, anchorDay);
};

export const addMonthsToDate = (startDateStr: string, monthsToAdd: number): string => {
  return addMonthsWithAnchorDay(startDateStr, monthsToAdd);
};

export const generateInstallmentDates = (startDateStr: string, count: number): string[] => {
  const dates: string[] = [];
  for (let i = 0; i < count; i++) {
    dates.push(addMonthsWithAnchorDay(startDateStr, i));
  }
  return dates;
};
