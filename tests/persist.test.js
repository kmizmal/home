import test from "node:test";
import assert from "node:assert/strict";
import { PERSIST_PICK, restorePreferences, migrateLegacySnapshot } from "../src/store/persist.js";

const fakeStorage = (initial) => {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    peek: (key) => store.get(key),
  };
};

test("持久化白名单只含用户偏好", () => {
  assert.deepEqual(
    [...PERSIST_PICK].sort(),
    [
      "coverType",
      "footerBlur",
      "musicClick",
      "musicVolume",
      "playerAutoplay",
      "playerLoop",
      "playerLrcShow",
      "playerOrder",
      "siteStartShow",
    ].sort(),
  );
});

test("旧全量快照只恢复白名单字段", () => {
  const snapshot = JSON.stringify({
    coverType: "2",
    musicVolume: 0,
    backgroundShow: true,
    imgLoadStatus: true,
    musicIsOk: true,
    playerLrc: "旧歌词",
    setOpenState: true,
  });
  assert.deepEqual(restorePreferences(snapshot), { coverType: "2", musicVolume: 0 });
});

test("损坏或缺失快照回退为空对象", () => {
  assert.deepEqual(restorePreferences("{not json"), {});
  assert.deepEqual(restorePreferences(null), {});
  assert.deepEqual(restorePreferences("null"), {});
  assert.deepEqual(restorePreferences(JSON.stringify([1, 2])), {});
});

test("白名单外字段即使在快照里也不返回", () => {
  const restored = restorePreferences(JSON.stringify({ backgroundShow: false, mobileOpenState: true }));
  assert.deepEqual(Object.keys(restored), []);
});

test("旧版全量快照会被就地裁剪为白名单", () => {
  const storage = fakeStorage({
    data: JSON.stringify({ coverType: "1", backgroundShow: true, musicIsOk: true }),
  });
  assert.equal(migrateLegacySnapshot(storage), true);
  assert.deepEqual(JSON.parse(storage.peek("data")), { coverType: "1" });
});

test("已是白名单或损坏的快照不再改写", () => {
  const clean = fakeStorage({ data: JSON.stringify({ coverType: "1" }) });
  assert.equal(migrateLegacySnapshot(clean), false);

  const broken = fakeStorage({ data: "{not json" });
  assert.equal(migrateLegacySnapshot(broken), false);

  const missing = fakeStorage({});
  assert.equal(migrateLegacySnapshot(missing), false);
  assert.equal(migrateLegacySnapshot(null), false);
});
