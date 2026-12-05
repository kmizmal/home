import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPlayerUrl,
  normalizePlayerList,
  PlayerSourceError,
} from "../src/api/playerSource.js";

const isCode = (code) => (error) =>
  error instanceof PlayerSourceError && error.code === code;

test("buildPlayerUrl 保留端点已有查询参数并编码搜索词", () => {
  const url = buildPlayerUrl("https://api.example.com/meting?x=1", {
    server: "tencent",
    type: "search",
    id: "a&b#c d",
  });
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get("x"), "1");
  assert.equal(parsed.searchParams.get("server"), "tencent");
  assert.equal(parsed.searchParams.get("type"), "search");
  assert.equal(parsed.searchParams.get("id"), "a&b#c d");
  assert.equal(parsed.hash, "");
});

test("buildPlayerUrl 空端点抛 invalid", () => {
  assert.throws(
    () => buildPlayerUrl("", { server: "netease", type: "playlist", id: "1" }),
    isCode("invalid"),
  );
});

test("normalizePlayerList 规范化字段并丢弃不可播放地址", () => {
  const songs = normalizePlayerList([
    {
      title: "A",
      author: "B",
      url: "https://cdn.example.com/a.mp3",
      pic: "https://cdn.example.com/a.jpg",
      lrc: "https://cdn.example.com/a.lrc",
    },
    { name: "丢弃", artist: "x", url: "javascript:alert(1)" },
  ]);
  assert.deepEqual(songs, [
    {
      name: "A",
      artist: "B",
      url: "https://cdn.example.com/a.mp3",
      cover: "https://cdn.example.com/a.jpg",
      lrc: "https://cdn.example.com/a.lrc",
    },
  ]);
});

test("normalizePlayerList 对旧 JSONP 格式抛 unsupported", () => {
  assert.throws(
    () =>
      normalizePlayerList([
        { name: "x", url: "@jsonp@callback@https://api.example.com/p" },
      ]),
    isCode("unsupported"),
  );
});

test("normalizePlayerList 混合列表保留可用歌曲", () => {
  const songs = normalizePlayerList([
    { name: "旧格式", url: "@a@b@https://api.example.com/p" },
    { name: "可用", url: "https://cdn.example.com/ok.mp3" },
  ]);
  assert.equal(songs.length, 1);
  assert.equal(songs[0].name, "可用");
});

test("normalizePlayerList 空数组抛 empty，非数组抛 invalid", () => {
  assert.throws(() => normalizePlayerList([]), isCode("empty"));
  assert.throws(() => normalizePlayerList({ data: [] }), isCode("invalid"));
});
