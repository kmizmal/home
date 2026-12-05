<template>
  <div class="weather" v-if="hasWeather">
    <span>{{ weatherData.adCode.city }}&nbsp;</span>
    <span>{{ weatherData.weather.weather }}&nbsp;</span>
    <span v-if="temperatureText">{{ temperatureText }}</span>
    <span class="sm-hidden">
      &nbsp;{{
        weatherData.weather.winddirection?.endsWith("风")
          ? weatherData.weather.winddirection
          : weatherData.weather.winddirection + "风"
      }}&nbsp;
    </span>
    <span class="sm-hidden">{{ weatherData.weather.windpower }}&nbsp;级</span>
  </div>
  <div class="weather" v-else>
    <span>天气数据获取失败</span>
  </div>
</template>

<script setup>
import { getAdcode, getWeather, getOtherWeather, getProxyWeather } from "@/api";
import { Error } from "@icon-park/vue-next";
import { formatTemperature, pickAmapAdcode, pickAmapLive, pickOtherWeather } from "@/utils/weather.js";

// 高德开发者 Key；配置 VITE_WEATHER_PROXY 时整条链路走自建代理，避免私密 Key 进入前端包
const mainKey = import.meta.env.VITE_WEATHER_KEY;
const proxyEndpoint = import.meta.env.VITE_WEATHER_PROXY;

// 天气数据
const weatherData = reactive({
  adCode: {
    city: null, // 城市
    adcode: null, // 城市编码
  },
  weather: {
    weather: null, // 天气现象
    temperature: "", // 实时气温
    winddirection: "", // 风向描述
    windpower: "", // 风力级别
  },
});

const hasWeather = computed(() => Boolean(weatherData.adCode.city && weatherData.weather.weather));
const temperatureText = computed(() => {
  const text = formatTemperature(weatherData.weather.temperature);
  return text ? `${text}℃` : "";
});

// 自建代理返回 { city, weather }
const applyProxyWeather = (payload) => {
  const weather = payload?.weather;
  if (!payload?.city || !weather?.weather) throw new Error("天气代理数据格式异常");
  weatherData.adCode = { city: String(payload.city), adcode: null };
  weatherData.weather = {
    weather: String(weather.weather),
    temperature: formatTemperature(weather.temperature),
    winddirection: weather.winddirection ?? "",
    windpower: weather.windpower ?? "",
  };
};

// 获取天气数据
const getWeatherData = async () => {
  try {
    // 有代理优先走代理，私密 Key 不再出现在浏览器请求中
    if (proxyEndpoint) {
      applyProxyWeather(await getProxyWeather(proxyEndpoint));
      return;
    }
    if (!mainKey) {
      console.log("未配置高德 Key，使用备用天气接口");
      const parsed = pickOtherWeather(await getOtherWeather());
      if (!parsed) throw new Error("备用天气数据格式异常");
      weatherData.adCode = { city: parsed.city, adcode: null };
      weatherData.weather = parsed.weather;
      return;
    }
    // 获取 Adcode
    const adCode = pickAmapAdcode(await getAdcode(mainKey));
    if (!adCode) throw new Error("地区查询失败");
    weatherData.adCode = { city: adCode.city, adcode: adCode.adcode };
    // 获取天气信息
    const live = pickAmapLive(await getWeather(mainKey, adCode.adcode));
    if (!live) throw new Error("天气数据格式异常");
    weatherData.weather = live;
  } catch (error) {
    console.error("天气信息获取失败", error);
    onError("天气信息获取失败");
  }
};

// 报错信息
const onError = (message) => {
  ElMessage({
    message,
    icon: h(Error, {
      theme: "filled",
      fill: "#efefef",
    }),
  });
  console.error(message);
};

onMounted(() => {
  // 调用获取天气
  getWeatherData();
});
</script>
