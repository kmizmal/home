import test from "node:test";
import assert from "node:assert/strict";
import { resolveVolume, clampVolume } from "../src/utils/volume.js";

test("缺失或非法音量回退默认值", () => {
  assert.equal(resolveVolume(null), 0.7);
  assert.equal(resolveVolume(undefined), 0.7);
  assert.equal(resolveVolume("abc"), 0.7);
  assert.equal(resolveVolume(NaN), 0.7);
  assert.equal(resolveVolume(Infinity), 0.7);
});

test("0 是有效音量并保持不变", () => {
  assert.equal(resolveVolume(0), 0);
  assert.equal(resolveVolume("0"), 0);
});

test("有效音量原样保留并限制在 0~1", () => {
  assert.equal(resolveVolume(0.35), 0.35);
  assert.equal(resolveVolume("0.5"), 0.5);
  assert.equal(resolveVolume(2), 1);
  assert.equal(resolveVolume(-1), 0);
  assert.equal(clampVolume(1.5), 1);
});
