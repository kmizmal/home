// 歌单接口数据契约：只接受纯 JSON，任何字段都不会被当作可执行资源地址。
export const PLAYER_ERRORS = {
  EMPTY: "empty",
  INVALID: "invalid",
  UNSUPPORTED: "unsupported",
  NETWORK: "network",
};

export class PlayerSourceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "PlayerSourceError";
    this.code = code;
  }
}

const isPlayableUrl = (url) => typeof url === "string" && /^https?:\/\//i.test(url.trim());

/**
 * 拼装歌单请求地址，保留端点自身已有参数，并对每个参数单独编码。
 * @param {string} endpoint 形如 https://api.example.com/meting?x=1
 * @param {{server?: string, type?: string, id?: string}} query
 * @returns {string}
 */
export const buildPlayerUrl = (endpoint, { server, type, id } = {}) => {
  if (typeof endpoint !== "string" || endpoint.trim() === "") {
    throw new PlayerSourceError(PLAYER_ERRORS.INVALID, "未配置歌曲接口地址");
  }
  let url;
  try {
    url = new URL(endpoint.trim());
  } catch {
    throw new PlayerSourceError(PLAYER_ERRORS.INVALID, "歌曲接口地址不是合法 URL");
  }
  if (!/^https?:$/i.test(url.protocol)) {
    throw new PlayerSourceError(PLAYER_ERRORS.INVALID, "歌曲接口地址必须是 http(s)");
  }
  for (const [key, value] of Object.entries({ server, type, id })) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, String(value));
  }
  return url.toString();
};

/**
 * 规范化歌单响应。旧版 JSONP 包（url 以 @ 开头）与不可播放地址一律丢弃，
 * 绝不再向它们发第二次请求。
 * @param {unknown} payload
 * @returns {{name: string, artist: string, url: string, cover: string, lrc: string}[]}
 */
export const normalizePlayerList = (payload) => {
  if (!Array.isArray(payload)) {
    throw new PlayerSourceError(PLAYER_ERRORS.INVALID, "歌单响应不是数组");
  }
  if (payload.length === 0) {
    throw new PlayerSourceError(PLAYER_ERRORS.EMPTY, "歌单为空");
  }

  const songs = [];
  for (const raw of payload) {
    if (!raw || typeof raw !== "object") continue;
    const url = typeof raw.url === "string" ? raw.url.trim() : "";
    if (!isPlayableUrl(url)) continue;
    songs.push({
      name: raw.name || raw.title || "未知歌曲",
      artist: raw.artist || raw.author || "未知歌手",
      url,
      cover: raw.cover || raw.pic || "",
      lrc: typeof raw.lrc === "string" ? raw.lrc : "",
    });
  }

  if (songs.length === 0) {
    throw new PlayerSourceError(PLAYER_ERRORS.UNSUPPORTED, "音源不支持或没有可播放的歌曲");
  }
  return songs;
};

export const playerErrorMessage = (error) => {
  if (error instanceof PlayerSourceError) {
    if (error.code === PLAYER_ERRORS.EMPTY) return "歌单为空，请检查播放 ID";
    if (error.code === PLAYER_ERRORS.UNSUPPORTED) return "当前音源不支持，请更换歌曲接口";
    if (error.code === PLAYER_ERRORS.INVALID) return "歌曲接口返回格式异常";
    if (error.code === PLAYER_ERRORS.NETWORK) return "歌曲接口连接失败";
  }
  return "播放器加载失败";
};
