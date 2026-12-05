// 音量解析：0 是有效值，只有缺失或非法值才回退默认音量。
export const DEFAULT_VOLUME = 0.7;

export const clampVolume = (value) => Math.min(1, Math.max(0, value));

/**
 * @param {unknown} value 持久化或滑块传来的音量
 * @param {number} fallback
 * @returns {number} 0~1 之间的有效音量
 */
export const resolveVolume = (value, fallback = DEFAULT_VOLUME) => {
  if (value === null || value === undefined || value === "") return fallback;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return clampVolume(numeric);
};
