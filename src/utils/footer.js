import { calendarDiff } from "./dateStats.js";

const parseStartDate = (value) => {
  const text = value?.trim();
  const parts = text?.match(/^(\d{4})([-/])(\d{1,2})\2(\d{1,2})(?=$|[T ])/i);
  if (!parts) return null;

  // 纯日期按本地日历构造，避免元旦被当作 UTC 而退回上一年。
  const [, year, , month, day] = parts.map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  if (parts[0] === text) return date;

  // 带时间的建站配置保留原有时间和时区语义。
  const timestamp = new Date(text);
  return Number.isNaN(timestamp.getTime()) ? null : timestamp;
};

export const normalizeFooterInfo = ({ start, author, icp, url }, now) => {
  const date = parseStartDate(start);
  const year = now.getFullYear();
  const startYear = calendarDiff(date, now) ? date.getFullYear() : year;
  const address = url?.trim() || "https://www.imsyy.top";

  return {
    years: startYear < year ? `${startYear} - ${year}` : String(year),
    author: author?.trim() ?? "",
    icp: icp?.trim() ?? "",
    url: /^(?:https?:)?\/\//i.test(address) ? address : `//${address}`,
  };
};
