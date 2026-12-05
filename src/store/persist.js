// 持久化白名单：只恢复用户偏好，绝不恢复临时 UI 与播放状态。
export const STORAGE_KEY = "data";

export const PERSIST_PICK = [
  "coverType",
  "musicVolume",
  "siteStartShow",
  "musicClick",
  "playerLrcShow",
  "footerBlur",
  "playerAutoplay",
  "playerLoop",
  "playerOrder",
];

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

/**
 * 从快照字符串里只挑出白名单字段。
 * @param {string|null} raw
 * @returns {Record<string, unknown>}
 */
export const restorePreferences = (raw) => {
  if (typeof raw !== "string" || raw.trim() === "") return {};
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!isPlainObject(parsed)) return {};
  const restored = {};
  for (const key of PERSIST_PICK) {
    if (Object.prototype.hasOwnProperty.call(parsed, key)) restored[key] = parsed[key];
  }
  return restored;
};

/**
 * 把旧版全量快照就地裁剪为白名单，避免临时状态在后续版本被再次读取。
 * @param {Storage|undefined|null} storage
 * @returns {boolean} 是否真的改写过快照
 */
export const migrateLegacySnapshot = (storage) => {
  if (!storage || typeof storage.getItem !== "function") return false;
  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!isPlainObject(parsed)) return false;
  if (Object.keys(parsed).every((key) => PERSIST_PICK.includes(key))) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(restorePreferences(raw)));
  } catch {
    return false;
  }
  return true;
};
