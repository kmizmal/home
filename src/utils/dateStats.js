// 建站日期统计：按本地日历计算，月末不存在时收敛到当月最后一天。
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const toDate = (value) => {
  if (value instanceof Date) return new Date(value.getTime());
  if (value === null || value === undefined || value === "") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const utcDayNumber = (date) =>
  Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);

const addMonthsClamped = (date, months) => {
  const total = date.getMonth() + months;
  const year = date.getFullYear() + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const daysInTargetMonth = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(date.getDate(), daysInTargetMonth));
};

/**
 * @param {Date|string} start
 * @param {Date|string} end
 * @returns {{years: number, months: number, days: number}|null} 结束早于开始时为 null
 */
export const calendarDiff = (start, end) => {
  const from = toDate(start);
  const to = toDate(end);
  if (!from || !to) return null;

  const first = startOfDay(from);
  const last = startOfDay(to);
  if (last < first) return null;

  let years = last.getFullYear() - first.getFullYear();
  let months = last.getMonth() - first.getMonth();
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  let anchor = addMonthsClamped(first, years * 12 + months);
  if (anchor > last) {
    months -= 1;
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    anchor = addMonthsClamped(first, years * 12 + months);
  }

  return {
    years,
    months,
    days: utcDayNumber(last) - utcDayNumber(anchor),
  };
};

/**
 * @param {Date|string|null} startDate .env 里的建站日期
 * @param {Date} now
 * @returns {string} 非法或未来日期返回空串
 */
export const siteDateStatistics = (startDate, now = new Date()) => {
  const diff = calendarDiff(startDate, now);
  if (!diff) return "";
  return `本站已经苟活了 ${diff.years} 年 ${diff.months} 月 ${diff.days} 天`;
};
