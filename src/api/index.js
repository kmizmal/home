import {
  buildPlayerUrl,
  normalizePlayerList,
  PlayerSourceError,
  PLAYER_ERRORS,
} from "./playerSource.js";

/**
 * 音乐播放器
 */

// 获取音乐播放列表：仅接受纯 JSON，旧版 JSONP 音源会被明确拒绝而不是加载脚本
export const getPlayerList = async (server, type, id, { signal } = {}) => {
  const url = buildPlayerUrl(import.meta.env.VITE_SONG_API, { server, type, id });

  let res;
  try {
    res = await fetch(url, { signal });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new PlayerSourceError(PLAYER_ERRORS.NETWORK, "歌曲接口连接失败");
  }
  if (!res.ok) {
    throw new PlayerSourceError(PLAYER_ERRORS.NETWORK, `歌曲接口返回 ${res.status}`);
  }

  let payload;
  try {
    payload = await res.json();
  } catch {
    throw new PlayerSourceError(PLAYER_ERRORS.INVALID, "歌曲接口返回的不是 JSON");
  }
  return normalizePlayerList(payload);
};

/**
 * 一言
 */

const requestJson = async (url, { signal } = {}) => {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`请求失败：${res.status}`);
  return await res.json();
};

// 获取一言数据
export const getHitokoto = async ({ signal } = {}) =>
  await requestJson("https://v1.hitokoto.cn", { signal });

/**
 * 天气
 */

// 获取高德地理位置信息
export const getAdcode = async (key, { signal } = {}) => {
  const url = new URL("https://restapi.amap.com/v3/ip");
  url.searchParams.set("key", key);
  return await requestJson(url.toString(), { signal });
};

// 获取高德地理天气信息
export const getWeather = async (key, city, { signal } = {}) => {
  const url = new URL("https://restapi.amap.com/v3/weather/weatherInfo");
  url.searchParams.set("key", key);
  url.searchParams.set("city", city);
  return await requestJson(url.toString(), { signal });
};

// 获取教书先生天气 API
// https://api.oioweb.cn/doc/weather/GetWeather
export const getOtherWeather = async ({ signal } = {}) =>
  await requestJson("https://api.oioweb.cn/api/weather/GetWeather", { signal });

// 可选的自建天气代理（推荐用于隐藏私密 Key），返回 { city, weather }
export const getProxyWeather = async (endpoint, { signal } = {}) =>
  await requestJson(endpoint, { signal });
