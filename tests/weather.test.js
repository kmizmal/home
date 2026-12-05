import test from "node:test";
import assert from "node:assert/strict";
import {
  pickAmapAdcode,
  pickAmapLive,
  pickOtherWeather,
  formatTemperature,
} from "../src/utils/weather.js";

test("地区查询成功才返回城市", () => {
  assert.deepEqual(pickAmapAdcode({ infocode: "10000", city: "杭州", adcode: "330100" }), {
    city: "杭州",
    adcode: "330100",
  });
  assert.equal(pickAmapAdcode({ infocode: "10001", city: [], adcode: [] }), null);
  assert.equal(pickAmapAdcode({ infocode: "10000", city: [], adcode: [] }), null);
  assert.equal(pickAmapAdcode(null), null);
});

test("实况天气保留 0 度并忽略空列表", () => {
  assert.deepEqual(
    pickAmapLive({
      lives: [
        { weather: "晴", temperature: "0", winddirection: "东", windpower: "3" },
      ],
    }),
    { weather: "晴", temperature: "0", winddirection: "东", windpower: "3" },
  );
  assert.equal(pickAmapLive({ lives: [] }), null);
  assert.equal(pickAmapLive({}), null);
});

test("备用天气接口字段映射", () => {
  const picked = pickOtherWeather({
    result: {
      city: { City: "上海" },
      condition: {
        day_weather: "多云",
        min_degree: 0,
        max_degree: 0,
        day_wind_direction: "北",
        day_wind_power: "2",
      },
    },
  });
  assert.deepEqual(picked, {
    city: "上海",
    weather: {
      weather: "多云",
      temperature: "0",
      winddirection: "北",
      windpower: "2",
    },
  });
  assert.equal(pickOtherWeather({ result: null }), null);
});

test("温度格式化丢弃空值与 NaN，保留 0", () => {
  assert.equal(formatTemperature("0"), "0");
  assert.equal(formatTemperature(0), "0");
  assert.equal(formatTemperature("25.4"), "25");
  assert.equal(formatTemperature(null), "");
  assert.equal(formatTemperature(""), "");
  assert.equal(formatTemperature("abc"), "");
});
