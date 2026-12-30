import test from "node:test";
import assert from "node:assert/strict";
import { normalizeFooterInfo } from "../src/utils/footer.js";

const now = new Date(2026, 0, 2);
const info = (fields) => normalizeFooterInfo(fields, now);

test("年份区间", () => {
  assert.equal(info({ start: "2025-12-31" }).years, "2025 - 2026");
  assert.equal(info({ start: "2024-02-29" }).years, "2024 - 2026");
  assert.equal(info({ start: "2025-01-01" }).years, "2025 - 2026");
  assert.equal(info({ start: "2023-12-31 23:59:59" }).years, "2023 - 2026");
  assert.equal(info({ start: "2024/02/29 12:00:00" }).years, "2024 - 2026");
});

test("单年", () => {
  for (const start of [undefined, null, "", " ", "bad", "2025-02-29", "2026-01-01", "2027-01-01"]) {
    assert.equal(info({ start }).years, "2026", `start: ${String(start)}`);
  }
  assert.equal(info({ start: "2025-02-29 12:00:00" }).years, "2026");
});

test("空值及空白", () => {
  assert.deepEqual(info({ author: "  ", icp: null, url: " " }), {
    years: "2026",
    author: "",
    icp: "",
    url: "https://www.imsyy.top",
  });
  const { author, icp } = info({ author: " Alex ", icp: " 沪ICP备1号 " });
  assert.equal(author, "Alex");
  assert.equal(icp, "沪ICP备1号");
});

test("地址", () => {
  assert.equal(info({}).url, "https://www.imsyy.top");
  assert.equal(info({ url: null }).url, "https://www.imsyy.top");
  assert.equal(info({ url: " example.org/a " }).url, "//example.org/a");
  for (const url of ["//example.org", "http://example.org", "https://example.org/a?b=1"]) {
    assert.equal(info({ url }).url, url);
  }
});
