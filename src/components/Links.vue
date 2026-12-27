<template>
  <div v-if="siteLinks[0]" class="links">
    <div class="line">
      <Icon size="20">
        <Link />
      </Icon>
      <span class="title">网站列表</span>
    </div>
    <FriendSwiper v-if="showFriendCard" @closefriend="showFriendCard = false" />

    <!-- 网站列表 -->
    <Swiper
      v-if="siteLinks[0] && !showFriendCard"
      :modules="[Pagination, Mousewheel]"
      :slides-per-view="1"
      :space-between="40"
      :pagination="{
        el: '.swiper-pagination',
        clickable: true,
        bulletElement: 'div',
      }"
      :mousewheel="true"
    >
      <SwiperSlide v-for="site in siteLinksList" :key="site">
        <el-row class="link-all" :gutter="20">
          <el-col v-for="(item, index) in site" :span="8" :key="item">
            <a
              class="item cards"
              :href="isFriendPanel(item) ? '#friend-links' : item.link"
              :target="isFriendPanel(item) ? undefined : '_blank'"
              :rel="isFriendPanel(item) ? undefined : 'noopener noreferrer'"
              :role="isFriendPanel(item) ? 'button' : undefined"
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
  </div>
</template>

<script setup>
import { Icon } from "@vicons/utils";
// 可前往 https://www.xicons.org 自行挑选并在此处引入
import { ref, computed, onMounted } from "vue";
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
} from "@vicons/fa";
import { mainStore } from "@/store";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Pagination, Mousewheel } from "swiper/modules";
import siteLinks from "@/assets/siteLinks.json";

const store = mainStore();
let showFriendCard = ref(false); // 控制友链卡片的显示状态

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

const toggleFriendCard = () => {
  const isOpening = !showFriendCard.value;
  showFriendCard.value = isOpening;
  // 打开友链面板时收起音乐列表，避免两个面板叠在一起
  if (isOpening && store.musicClick && typeof window.$openList === "function") {
    window.$openList();
  }
};

const onItemClick = (item, event) => {
  if (!isFriendPanel(item)) return;
  event.preventDefault();
  toggleFriendCard();
};

// onMounted(() => {
//   console.log(siteLinks);
// });
</script>

<style lang="scss" scoped>
.links {
  .line {
    margin: 2rem 0.25rem 1rem;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    animation: fade 0.5s;
    .title {
      margin-left: 8px;
      font-size: 1.15rem;
      text-shadow: 0 0 5px #00000050;
    }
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
  .friend-card-container {
    position: fixed;
    transition:
      opacity 0.3s ease-in-out,
      transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 999;
    left: 3%;
    top: 20%;
    width: 45%;
    display: grid;
    justify-items: center;
    gap: 30px;
    // padding: 20px;
    padding: 2rem;
    max-width: 1600px;
    background-color: rgb(18 20 35 / 56%);
    grid-template-columns: repeat(5, 1fr);

    @media (max-width: 1024px) {
      grid-template-columns: repeat(3, 1fr);
      margin: 0 auto;
    }
  }

  .friend-card-container::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: inherit;
    filter: blur(10px);
    z-index: -1;
    margin: -20px;
  }
  .iframe-container {
    width: 430px;
    height: 500px;
    overflow: hidden;
  }
  iframe {
    width: 450px;
    height: 450px;
    border: none;
    position: relative;
    right: 20px;
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    &::-webkit-scrollbar {
      display: none;
    }
  }
}
</style>
