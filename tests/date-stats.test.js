import test from "node:test";
import assert from "node:assert/strict";
import { calendarDiff, siteDateStatistics } from "../src/utils/dateStats.js";

test("跨月取月末为锚点", () => {
  assert.deepEqual(calendarDiff(new Date(2025, 0, 31), new Date(2025, 3, 1)), {
    years: 0,
    months: 2,
    days: 1,
  });
});

test("月末到下月月末归一为整月", () => {
  assert.deepEqual(calendarDiff(new Date(2025, 0, 31), new Date(2025, 2, 1)), {
    years: 0,
    months: 1,
    days: 1,
  });
  assert.deepEqual(calendarDiff(new Date(2025, 0, 31), new Date(2025, 1, 28)), {
    years: 0,
    months: 1,
    days: 0,
  });
});

test("闰日周年与跨年", () => {
  assert.deepEqual(calendarDiff(new Date(2024, 1, 29), new Date(2025, 2, 1)), {
    years: 1,
    months: 0,
    days: 1,
  });
  assert.deepEqual(calendarDiff(new Date(2024, 11, 31), new Date(2025, 0, 1)), {
    years: 0,
    months: 0,
    days: 1,
  });
  assert.deepEqual(calendarDiff(new Date(2024, 1, 28), new Date(2024, 2, 1)), {
    years: 0,
    months: 0,
    days: 2,
  });
});

test("同日与倒置日期", () => {
  assert.deepEqual(calendarDiff(new Date(2025, 5, 1), new Date(2025, 5, 1)), {
    years: 0,
    months: 0,
    days: 0,
  });
  assert.equal(calendarDiff(new Date(2025, 5, 2), new Date(2025, 5, 1)), null);
});

test("建站文案与非法输入", () => {
  assert.equal(
    siteDateStatistics(new Date(2025, 0, 31), new Date(2025, 3, 1)),
    "本站已经苟活了 0 年 2 月 1 天",
  );
  assert.equal(siteDateStatistics(null, new Date(2025, 3, 1)), "");
  assert.equal(siteDateStatistics("not-a-date", new Date(2025, 3, 1)), "");
  assert.equal(siteDateStatistics(new Date(2025, 3, 2), new Date(2025, 3, 1)), "");
});
