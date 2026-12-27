<template>
  <div v-if="siteLinks[0]" class="links">
    <div class="line">
      <Icon size="20">
        <component :is="showFriendCard ? UserFriends : Link" />
      </Icon>
      <h2 class="title">{{ showFriendCard ? "友情链接" : "网站列表" }}</h2>
      <span v-if="showFriendCard" class="count">{{ friendCount }} 位好友</span>
      <button
        v-if="showFriendCard"
        class="back"
        type="button"
        aria-label="返回网站列表"
        title="返回网站列表"
        @click="closeFriendCard"
      >
        <Icon size="12">
          <ArrowLeft />
        </Icon>
        返回
      </button>
    </div>

    <div class="links-body">
      <Transition name="links-switch" mode="out-in" @after-enter="restoreFocus">
        <FriendSwiper v-if="showFriendCard" id="friend-panel" key="friends" />
        <Swiper
          v-else
          key="sites"
          class="links-sites"
          :modules="[Pagination, Mousewheel]"
          :slides-per-view="1"
          :space-between="40"
          :pagination="{
            el: '.links-sites .swiper-pagination',
            clickable: true,
            bulletElement: 'div',
          }"
          :mousewheel="true"
        >
          <SwiperSlide v-for="(site, slideIndex) in siteLinksList" :key="slideIndex">
            <el-row class="link-all" :gutter="20">
              <el-col v-for="(item, index) in site" :key="item.name || item.link" :span="8">
                <a
                  class="item cards"
                  :href="isFriendPanel(item) ? '#friend-links' : item.link"
                  :target="isFriendPanel(item) ? undefined : '_blank'"
                  :rel="isFriendPanel(item) ? undefined : 'noopener noreferrer'"
                  :role="isFriendPanel(item) ? 'button' : undefined"
                  :aria-expanded="isFriendPanel(item) ? showFriendCard : undefined"
                  :aria-controls="isFriendPanel(item) ? 'friend-panel' : undefined"
                  :data-friend-trigger="isFriendPanel(item) ? '' : undefined"
                  :style="index < 3 ? 'margin-bottom: 20px' : null"
                  @click="onItemClick(item, $event)"
                >
                  <Icon size="26">
                    <component :is="siteIcon[item.icon]" />
                  </Icon>
                  <span class="name text-hidden">{{ item.name }}</span>
                </a>
              </el-col>
            </el-row>
          </SwiperSlide>
          <div class="swiper-pagination" />
        </Swiper>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { Icon } from "@vicons/utils";
// 可前往 https://www.xicons.org 自行挑选并在此处引入
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import {
  Link,
  Blog,
  Compass,
  Book,
  Cloud,
  Toolbox,
  LaptopCode,
  ClipboardList,
  AddressCardRegular,
  UserFriends,
  ArrowLeft,
} from "@vicons/fa";
import { mainStore } from "@/store";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Pagination, Mousewheel } from "swiper/modules";
import siteLinks from "@/assets/siteLinks.json";
import friendLinks from "@/assets/friendLinks.json";

const store = mainStore();
const showFriendCard = ref(false); // 控制友链卡片的显示状态
const friendCount = friendLinks.length;

// 计算网站链接
const siteLinksList = computed(() => {
  const result = [];
  for (let i = 0; i < siteLinks.length; i += 6) {
    const subArr = siteLinks.slice(i, i + 6);
    result.push(subArr);
  }
  return result;
});

// 网站链接图标
const siteIcon = {
  Book,
  Blog,
  Compass,
  Cloud,
  ClipboardList,
  LaptopCode,
  AddressCardRegular,
  Toolbox,
};

// 链接跳转：普通链接交给 <a> 原生行为（新标签页 + 键盘可达），友链改为按钮语义
const isFriendPanel = (item) => item?.name === "友链";

// 切换面板后，把焦点交给新面板里的第一个可操作元素；关闭时还给“友链”入口
let pendingFocus = "";

const restoreFocus = () => {
  if (pendingFocus === "friend") {
    document.querySelector("#friend-panel .friend-card")?.focus();
  } else if (pendingFocus === "sites") {
    document.querySelector(".links [data-friend-trigger]")?.focus();
  }
  pendingFocus = "";
};

const openFriendCard = () => {
  pendingFocus = "friend";
  showFriendCard.value = true;
  // 打开友链面板时收起音乐列表，避免两个面板叠在一起
  if (store.musicClick && typeof window.$openList === "function") {
    window.$openList();
  }
};

const closeFriendCard = () => {
  if (!showFriendCard.value) return;
  pendingFocus = "sites";
  showFriendCard.value = false;
};

const onItemClick = (item, event) => {
  if (!isFriendPanel(item)) return;
  event.preventDefault();
  if (showFriendCard.value) closeFriendCard();
  else openFriendCard();
};

const onKeydown = (event) => {
  if (event.key === "Escape" && showFriendCard.value) {
    closeFriendCard();
  }
};

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>

<style lang="scss" scoped>
.links {
  .line {
    margin: 2rem 0.25rem 1rem;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    animation: fade 0.5s;
    filter: drop-shadow(0 1px 2px rgb(0 0 0 / 45%));

    .title {
      margin-left: 8px;
      font-size: 1.15rem;
      font-weight: 500;
      text-shadow:
        0 1px 3px rgb(0 0 0 / 55%),
        0 0 10px rgb(0 0 0 / 30%);
    }

    .count {
      margin-left: 8px;
      padding: 1px 8px;
      border-radius: 999px;
      background-color: rgb(0 0 0 / 28%);
      color: #fff;
      font-size: 0.7rem;
      line-height: 1.6;
      letter-spacing: 0.02em;
    }

    .back {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: auto;
      padding: 4px 10px;
      border: 1px solid rgb(255 255 255 / 22%);
      border-radius: 999px;
      background-color: rgb(0 0 0 / 22%);
      color: #fff;
      font-family: inherit;
      font-size: 0.78rem;
      line-height: 1.4;
      cursor: pointer;
      transition:
        background-color 0.25s,
        border-color 0.25s,
        transform 0.2s;

      &:hover {
        background-color: rgb(0 0 0 / 40%);
        border-color: rgb(255 255 255 / 45%);
      }

      &:active {
        transform: scale(0.96);
      }

      &:focus-visible {
        outline: 2px solid #fff;
        outline-offset: 2px;
      }
    }
  }

  .links-body {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 241px;
  }

  .swiper {
    left: -10px;
    width: calc(100% + 20px);
    padding: 5px 10px 0;
    z-index: 0;

    .swiper-slide {
      height: 100%;
    }

    .swiper-pagination {
      margin-top: 12px;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;

      :deep(.swiper-pagination-bullet) {
        background-color: #fff;
        width: 20px;
        height: 4px;
        margin: 0 4px;
        border-radius: 4px;
        opacity: 0.2;
        transition: opacity 0.3s;

        &.swiper-pagination-bullet-active {
          opacity: 1;
        }

        &:hover {
          opacity: 1;
        }
      }
    }
  }

  .link-all {
    height: 220px;

    .item {
      height: 100px;
      width: 100%;
      display: flex;
      align-items: center;
      flex-direction: row;
      justify-content: center;
      padding: 0 10px;
      animation: fade 0.5s;

      &:hover {
        transform: scale(1.02);
        background: rgb(0 0 0 / 40%);
        transition: 0.3s;
      }

      &:active {
        transform: scale(1);
      }

      &:focus-visible {
        outline: 2px solid #fff;
        outline-offset: 2px;
      }

      .name {
        font-size: 1.1rem;
        margin-left: 8px;
      }

      @media (min-width: 720px) and (max-width: 820px) {
        .name {
          display: none;
        }
      }

      @media (max-width: 720px) {
        height: 80px;
      }

      @media (max-width: 460px) {
        flex-direction: column;

        .name {
          font-size: 1rem;
          margin-left: 0;
          margin-top: 8px;
        }
      }
    }

    @media (max-width: 720px) {
      height: 180px;
    }
  }

  .links-switch-enter-active,
  .links-switch-leave-active {
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }

  .links-switch-enter-from {
    opacity: 0;
    transform: translateY(8px);
  }

  .links-switch-leave-to {
    opacity: 0;
    transform: translateY(-8px);
  }

  @media (max-width: 720px) {
    .links-body {
      min-height: 184px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .links-switch-enter-active,
    .links-switch-leave-active {
      transition: none;
    }
  }
}
</style>
