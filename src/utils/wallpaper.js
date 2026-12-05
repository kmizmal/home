// 壁纸来源解析：纯函数，供 Background.vue 使用。
export const FALLBACK_WALLPAPER = "/images/background1.jpg";
export const WALLPAPER_TIMEOUT_MS = 5000;

const LOCAL_WALLPAPER_COUNT = 20;

const REMOTE_WALLPAPERS = {
  1: "https://api.dujin.org/bing/1920.php",
  2: "https://api.vvhan.com/api/wallpaper/views",
  3: "https://api.vvhan.com/api/wallpaper/acg",
};

export const localWallpaper = (random = Math.random) => {
  const index = Math.min(
    LOCAL_WALLPAPER_COUNT,
    Math.floor(random() * LOCAL_WALLPAPER_COUNT) + 1,
  );
  return `/images/background${index}.jpg`;
};

/**
 * @param {string|number|undefined|null} type 设置里的壁纸种类，字符串 "0"~"4"
 * @param {{link?: string}[]} list backgroundlinks.json
 * @param {() => number} random
 * @returns {{url: string, type: string}}
 */
export const resolveWallpaper = (type, list = [], random = Math.random) => {
  const normalized = String(type ?? "0");

  if (REMOTE_WALLPAPERS[normalized]) {
    return { url: REMOTE_WALLPAPERS[normalized], type: normalized };
  }

  if (normalized === "4") {
    const items = Array.isArray(list)
      ? list.filter((item) => item && typeof item.link === "string" && item.link.trim())
      : [];
    if (items.length > 0) {
      const index = Math.min(items.length - 1, Math.floor(random() * items.length));
      return { url: items[index].link.trim(), type: "4" };
    }
    return { url: localWallpaper(random), type: "0" };
  }

  return { url: localWallpaper(random), type: "0" };
};
