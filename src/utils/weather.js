// 天气字段提取：0 度是有效温度，空值不得伪装成 0。
export const formatTemperature = (value) => {
  if (value === null || value === undefined || value === "") return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "";
  return String(Math.round(numeric));
};

export const pickAmapAdcode = (payload) => {
  if (!payload || payload.infocode !== "10000") return null;
  const city = typeof payload.city === "string" ? payload.city : "";
  const adcode = payload.adcode === undefined || payload.adcode === null ? "" : String(payload.adcode);
  if (!city || city === "[]" || !adcode || adcode === "[]") return null;
  return { city, adcode };
};

export const pickAmapLive = (payload) => {
  const live = payload?.lives?.[0];
  if (!live || !live.weather) return null;
  return {
    weather: String(live.weather),
    temperature: formatTemperature(live.temperature),
    winddirection: live.winddirection ?? "",
    windpower: live.windpower ?? "",
  };
};

export const pickOtherWeather = (payload) => {
  const result = payload?.result;
  const condition = result?.condition;
  if (!condition || !condition.day_weather) return null;
  const min = Number(condition.min_degree);
  const max = Number(condition.max_degree);
  const temperature =
    Number.isFinite(min) && Number.isFinite(max) ? formatTemperature((min + max) / 2) : "";
  return {
    city: result?.city?.City || "未知地区",
    weather: {
      weather: String(condition.day_weather),
      temperature,
      winddirection: condition.day_wind_direction ?? "",
      windpower: condition.day_wind_power ?? "",
    },
  };
};
