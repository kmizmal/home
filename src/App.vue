<template>
  <!-- 加载 -->
  <Loading />
  <!-- 壁纸 -->
  <Background />
  <!-- 主界面 -->
  <div class="home-layout">
    <main id="main" ref="main" :class="{ 'with-menu': !store.backgroundShow && !store.setOpenState }">
      <div class="container" v-show="!store.backgroundShow && !store.setOpenState">
        <section class="all">
          <MainLeft />
          <MainRight v-show="!store.boxOpenState" />
          <Box v-show="store.boxOpenState" />
        </section>
      </div>
      <button
        v-show="!store.backgroundShow && !store.setOpenState"
        class="menu"
        type="button"
        :aria-label="store.mobileOpenState ? '关闭菜单' : '打开菜单'"
        :aria-expanded="store.mobileOpenState"
        @click="toggleMobileMenu"
      >
        <Icon size="24" aria-hidden="true">
          <component :is="store.mobileOpenState ? CloseSmall : HamburgerButton" />
        </Icon>
      </button>
      <SakanaWidget v-show="!store.backgroundShow && !store.setOpenState" />
      <section
        class="more"
        v-show="!store.backgroundShow && store.setOpenState"
        @click="store.setOpenState = false"
      >
        <div class="settings-content">
          <MoreSet />
        </div>
      </section>
    </main>
    <Transition name="fade" mode="out-in">
      <Footer v-show="!store.backgroundShow && !store.setOpenState" />
    </Transition>
    <!-- 壁纸模式的可见退出入口（中键之外的触屏 / 键盘路径） -->
    <button
      v-if="store.backgroundShow"
      class="exit-wallpaper"
      type="button"
      @click="store.backgroundShow = false"
    >
      退出壁纸模式
    </button>
  </div>
</template>

<script setup>
import { helloInit, checkDays } from "@/utils/getTime.js";
import { HamburgerButton, CloseSmall } from "@icon-park/vue-next";
import { mainStore } from "@/store";
import { Icon } from "@vicons/utils";
import Loading from "@/components/Loading.vue";
import MainLeft from "@/views/Main/Left.vue";
import MainRight from "@/views/Main/Right.vue";
import Background from "@/components/Background.vue";
import Footer from "@/components/Footer.vue";
import SakanaWidget from "@/components/SakanaWidget.vue";
import Box from "@/views/Box/index.vue";
import MoreSet from "@/views/MoreSet/index.vue";
import cursorInit from "@/utils/cursor.js";
import config from "@/../package.json";

const store = mainStore();
const main = ref(null);

// 两个面板共享滚动区，切换时不沿用上一页的滚动位置。
const toggleMobileMenu = () => {
  store.mobileOpenState = !store.mobileOpenState;
  main.value.scrollTop = 0;
};

// 页面宽度
const getWidth = () => {
  store.setInnerWidth(window.innerWidth);
};

// 壁纸兜底：即使壁纸永远没加载完，也不能把界面留在加载层
const IMAGE_FAILSAFE_MS = 8000;
let failsafeTimer = null;

// 加载完成事件（壁纸动画结束或兜底超时后都会走到这里）
const loadComplete = () => {
  nextTick(() => {
    // 欢迎提示
    helloInit();
    // 默哀模式
    checkDays();
  });
};

// 监听宽度变化
watch(
  () => store.innerWidth,
  (value) => {
    if (value < 721) {
      store.boxOpenState = false;
      store.setOpenState = false;
    }
  },
);

let welcomeShown = false;

// 首次进入正文时再提示欢迎与默哀，且只提示一次
const onImageStatusChange = (loaded) => {
  if (!loaded || welcomeShown) return;
  welcomeShown = true;
  clearTimeout(failsafeTimer);
  failsafeTimer = null;
  loadComplete();
};

watch(
  () => store.imgLoadStatus,
  (loaded) => {
    onImageStatusChange(loaded);
  },
);

onMounted(() => {
  // 壁纸兜底计时器：装饰图失败不应拖住整个首页
  failsafeTimer = setTimeout(() => {
    if (!store.imgLoadStatus) {
      console.warn("壁纸加载超时，先展示主界面");
      store.setImgLoadStatus(true);
    }
  }, IMAGE_FAILSAFE_MS);
  onImageStatusChange(store.imgLoadStatus);

  // 自定义鼠标
  cursorInit();

  // 屏蔽右键
  document.oncontextmenu = () => {
    ElMessage({
      message: "为了浏览体验，本站禁用右键",
      grouping: true,
      duration: 2000,
    });
    return false;
  };

  // 鼠标中键事件
  window.addEventListener("mousedown", (event) => {
    if (event.button == 1) {
      store.backgroundShow = !store.backgroundShow;
      ElMessage({
        message: `已${store.backgroundShow ? "开启" : "退出"}壁纸展示状态`,
        grouping: true,
      });
    }
  });

  // 监听当前页面宽度
  getWidth();
  window.addEventListener("resize", getWidth);

  // 控制台输出
  const styleTitle1 = "font-size: 20px;font-weight: 600;color: rgb(244,167,89);";
  const styleTitle2 = "font-size:12px;color: rgb(244,167,89);";
  const styleContent = "color: rgb(30,152,255);";
  const title1 = "無名の主页";
  const title2 = `
 _____ __  __  _______     ____     __
|_   _|  \\/  |/ ____\\ \\   / /\\ \\   / /
  | | | \\  / | (___  \\ \\_/ /  \\ \\_/ /
  | | | |\\/| |\\___ \\  \\   /    \\   /
 _| |_| |  | |____) |  | |      | |
|_____|_|  |_|_____/   |_|      |_|`;
  const content = `\n\n版本: ${config.version}\n主页: ${config.home}\nGithub: ${config.github}`;
  console.info(`%c${title1} %c${title2} %c${content}`, styleTitle1, styleTitle2, styleContent);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", getWidth);
  clearTimeout(failsafeTimer);
  failsafeTimer = null;
});
</script>

<style lang="scss" scoped>
.home-layout {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  // 通常只滚动正文；页脚极长时整个布局也可滚动，给正文留出可操作空间。
  grid-template-rows: minmax(16rem, 1fr) auto;
  height: 100vh;
  height: 100dvh;
  overflow: auto;

  .exit-wallpaper {
    position: fixed;
    right: 50%;
    // 下载按钮距底 30px、高 40px，悬停放大 5% 后仍留出间距。
    bottom: calc(80px + env(safe-area-inset-bottom, 0px));
    transform: translateX(50%);
    z-index: 10;
    padding: 10px 18px;
    color: #efefef;
    font-size: 14px;
    background: #00000060;
    border: 1px solid #ffffff50;
    border-radius: 8px;
    cursor: pointer;

    &:hover {
      background: #00000080;
    }

    &:focus-visible {
      outline: 2px solid #efefef;
      outline-offset: 2px;
    }
  }
}

#main {
  position: relative;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  // 空间足够时居中；短屏时正文与挂件一起滚动，不挤占可读区域。
  grid-template-rows: 1fr max-content 1fr;
  overflow-x: hidden;
  overflow-y: auto;
  animation: fade-blur-main-in 0.65s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.5s backwards;

  .more {
    position: absolute;
    inset: 0;
    overflow: auto;
    background-color: #00000080;
    backdrop-filter: blur(20px);
    z-index: 2;
    animation: fade 0.5s;

    .settings-content {
      position: relative;
      height: 100%;
      min-height: 721px;
    }
  }

  .container {
    grid-row: 2;
    width: 100%;
    margin: 0 auto;
    padding: 0 0.5vw;

    .all {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1rem 0.75rem 1.75rem;
    }

    @media (max-width: 1200px) {
      padding: 0 2vw;
    }

    @media (max-width: 720px) {
      :deep(.right > .logo) {
        position: static;
        width: 100%;
        margin-bottom: 1rem;
      }
    }
  }

  @media (max-width: 720px) {
    // 菜单以外层布局为定位基准，正文滚动时始终有单独的操作区。
    &.with-menu {
      position: static;
      animation: none;
      margin-bottom: 48px;
    }
  }

  .menu {
    position: absolute;
    grid-row: 1 / 2;
    bottom: 6px;
    left: calc(50% - 28px);
    display: grid;
    place-items: center;
    width: 56px;
    height: 36px;
    border: 1px solid rgb(255 255 255 / 20%);
    background: rgb(0 0 0 / 30%);
    backdrop-filter: blur(10px);
    border-radius: 6px;
    transition: transform 0.3s;

    &:active {
      transform: scale(0.95);
    }

    &:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 3px;
    }

    @media (min-width: 721px) {
      display: none;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-layout,
  .exit-wallpaper,
  #main,
  #main .menu,
  #main .more {
    animation: none;
    transition: none;
  }
}
</style>
