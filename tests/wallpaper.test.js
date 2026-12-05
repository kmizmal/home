import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveWallpaper,
  FALLBACK_WALLPAPER,
  WALLPAPER_TIMEOUT_MS,
} from "../src/utils/wallpaper.js";

test("本地壁纸按 1~20 取随机序号", () => {
  assert.equal(resolveWallpaper("0", [], () => 0.5).url, "/images/background11.jpg");
  assert.equal(resolveWallpaper(0, [], () => 0).url, "/images/background1.jpg");
  assert.equal(resolveWallpaper("0", [], () => 0.999999).url, "/images/background20.jpg");
});

test("远程壁纸使用固定来源", () => {
  assert.equal(resolveWallpaper("1", [], () => 0).url, "https://api.dujin.org/bing/1920.php");
  assert.equal(resolveWallpaper("2", [], () => 0).url, "https://api.vvhan.com/api/wallpaper/views");
  assert.equal(resolveWallpaper("3", [], () => 0).url, "https://api.vvhan.com/api/wallpaper/acg");
});

test("自定义列表为空或未知类型回退本地壁纸", () => {
  assert.equal(resolveWallpaper("4", [], () => 0).url, "/images/background1.jpg");
  assert.equal(resolveWallpaper("99", [], () => 0).url, "/images/background1.jpg");
  assert.equal(resolveWallpaper(undefined, [], () => 0).url, "/images/background1.jpg");
});

test("自定义列表取一条链接", () => {
  const list = [{ link: "https://img.example.com/a.jpg" }];
  assert.equal(resolveWallpaper("4", list, () => 0).url, "https://img.example.com/a.jpg");
});

test("兜底图与等待上限是发布资源内的常量", () => {
  assert.equal(FALLBACK_WALLPAPER, "/images/background1.jpg");
  assert.equal(WALLPAPER_TIMEOUT_MS, 5000);
});
