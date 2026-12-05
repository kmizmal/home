<template>
  <div :class="store.backgroundShow ? 'cover show' : 'cover'">
    <img
      v-show="bgUrl && store.imgLoadStatus"
      :src="bgUrl"
      class="bg"
      alt=""
      @load="imgLoadComplete"
      @error="imgLoadError"
    />
    <div :class="store.backgroundShow ? 'gray hidden' : 'gray'" />
    <Transition name="fade" mode="out-in">
      <a
        v-if="store.backgroundShow && store.coverType != '3'"
        class="down"
        :href="bgUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        下载壁纸
      </a>
    </Transition>
  </div>
</template>

<script setup>
import { mainStore } from "@/store";
import backgroundlinks from "@/assets/backgroundlinks.json";
import { resolveWallpaper, FALLBACK_WALLPAPER, WALLPAPER_TIMEOUT_MS } from "@/utils/wallpaper.js";

const store = mainStore();
const bgUrl = ref("");
const emit = defineEmits(["loadComplete"]);

let requestToken = 0;
let watchdogTimer = null;
let loadTimer = null;
let failedOver = false;

const clearTimers = () => {
  clearTimeout(watchdogTimer);
  clearTimeout(loadTimer);
  watchdogTimer = null;
  loadTimer = null;
};

const markLoaded = () => {
  store.setImgLoadStatus(true);
  emit("loadComplete");
};

// 兜底到本地壁纸；本地壁纸仍失败则直接放行界面，绝不让装饰图卡住首页
const fallbackToLocal = (token) => {
  if (token !== requestToken) return;
  clearTimers();
  if (failedOver) {
    console.warn("本地兜底壁纸仍不可用，直接展示主界面");
    markLoaded();
    return;
  }
  failedOver = true;
  bgUrl.value = FALLBACK_WALLPAPER;
  watchdogTimer = setTimeout(() => fallbackToLocal(token), WALLPAPER_TIMEOUT_MS);
};

// 加载壁纸（远程源带超时兜底，只切换一次远程/本地，不无限重试）
const loadWallpaper = (type) => {
  requestToken += 1;
  const token = requestToken;
  failedOver = false;
  clearTimers();
  store.setImgLoadStatus(false);
  const { url } = resolveWallpaper(type, backgroundlinks);
  bgUrl.value = url;
  watchdogTimer = setTimeout(() => {
    console.warn("壁纸加载超时，使用本地兜底壁纸", url);
    fallbackToLocal(token);
  }, WALLPAPER_TIMEOUT_MS);
};

// 图片加载完成
const imgLoadComplete = () => {
  clearTimeout(watchdogTimer);
  watchdogTimer = null;
  clearTimeout(loadTimer);
  loadTimer = setTimeout(() => markLoaded(), 300);
};

// 图片显示失败
const imgLoadError = () => {
  console.warn("壁纸加载失败：", bgUrl.value);
  fallbackToLocal(requestToken);
};

// 监听壁纸切换
watch(
  () => store.coverType,
  (value) => {
    loadWallpaper(value);
  },
);

onMounted(() => {
  // 加载壁纸
  loadWallpaper(store.coverType);
});

onBeforeUnmount(() => {
  requestToken += 1;
  clearTimers();
});
</script>

<style lang="scss" scoped>
.cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transition: 0.25s;
  z-index: -1;

  &.show {
    z-index: 1;
  }

  .bg {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    backface-visibility: hidden;
    filter: blur(20px) brightness(0.3);
    transition:
      filter 0.3s,
      transform 0.3s;
    animation: fade-blur-in 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
    animation-delay: 0.45s;
  }
  .gray {
    opacity: 1;
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-image:
      radial-gradient(rgba(0, 0, 0, 0) 0, rgba(0, 0, 0, 0.5) 100%),
      radial-gradient(rgba(0, 0, 0, 0) 33%, rgba(0, 0, 0, 0.3) 166%);

    transition: 1.5s;
    &.hidden {
      opacity: 0;
      transition: 1.5s;
    }
  }
  .down {
    font-size: 16px;
    color: white;
    position: absolute;
    bottom: 30px;
    left: 0;
    right: 0;
    margin: 0 auto;
    display: block;
    padding: 20px 26px;
    border-radius: 8px;
    background-color: #00000030;
    width: 120px;
    height: 30px;
    display: flex;
    justify-content: center;
    align-items: center;
    &:hover {
      transform: scale(1.05);
      background-color: #00000060;
    }
    &:active {
      transform: scale(1);
    }
  }
}
</style>
