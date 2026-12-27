<template>
  <div class="friend-swiper" role="region" aria-label="友情链接">
    <Swiper
      class="friend-swiper__slider"
      :modules="[Pagination, Mousewheel, Keyboard, A11y]"
      :slides-per-view="1.1"
      :slides-per-group="1"
      :space-between="12"
      :breakpoints="breakpoints"
      :pagination="{
        el: '.friend-swiper .swiper-pagination',
        clickable: true,
      }"
      :mousewheel="true"
      :keyboard="{ enabled: true, onlyInViewport: true }"
      :a11y="{ enabled: true }"
    >
      <SwiperSlide v-for="(friend, index) in friends" :key="friend.link || friend.name">
        <a
          class="friend-card"
          :style="{ '--i': index }"
          :href="friend.link || undefined"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="avatar">
            <img
              v-if="!brokenAvatars.has(friend.avatar)"
              :src="friend.avatar"
              alt=""
              width="48"
              height="48"
              loading="lazy"
              decoding="async"
              @error="brokenAvatars.add(friend.avatar)"
            />
            <span v-else class="avatar-fallback" aria-hidden="true">
              {{ friend.name?.slice(0, 1) }}
            </span>
          </span>
          <span class="info">
            <span class="name">{{ friend.name }}</span>
            <span v-if="friend.description" class="description">{{ friend.description }}</span>
          </span>
        </a>
      </SwiperSlide>
    </Swiper>
    <div class="swiper-pagination"></div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { A11y, Keyboard, Mousewheel, Pagination } from "swiper/modules";
import friends from "@/assets/friendLinks.json";

// 按视口宽度决定一屏展示几位好友：窄屏露出下一张卡片的一角，提示可滑动
const breakpoints = {
  900: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 12 },
  1100: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 12 },
};

// 头像加载失败时回退为名字首字，避免出现破图
const brokenAvatars = reactive(new Set());
</script>

<style lang="scss" scoped>
.friend-swiper {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  min-height: 241px;

  .swiper {
    left: -4px;
    width: calc(100% + 8px);
    padding: 8px 4px 10px;
  }

  :deep(.swiper-slide) {
    display: flex;
    height: auto;
  }

  .swiper-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 0;
  }

  :deep(.swiper-pagination-bullet) {
    width: 20px;
    height: 4px;
    margin: 0 4px;
    border-radius: 4px;
    background-color: #fff;
    opacity: 0.25;
    transition: opacity 0.3s;
    cursor: pointer;

    &:hover {
      opacity: 0.7;
    }
  }

  :deep(.swiper-pagination-bullet-active) {
    opacity: 1;
  }

  // 只有一屏（没有可翻页内容）时隐藏分页器
  :deep(.swiper-pagination-lock) {
    display: none;
  }

  .friend-card {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 96px;
    padding: 14px;
    color: #fff;
    text-decoration: none;
    border: 1px solid rgb(255 255 255 / 16%);
    border-radius: 12px;
    background-color: rgb(0 0 0 / 28%);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    transition:
      transform 0.3s cubic-bezier(0.22, 0.61, 0.36, 1),
      background-color 0.3s ease,
      border-color 0.3s ease,
      box-shadow 0.3s ease;
    animation: friend-card-in 0.45s cubic-bezier(0.22, 0.61, 0.36, 1) backwards;
    animation-delay: calc(var(--i, 0) * 60ms);

    &:hover {
      color: #fff;
      text-decoration: none;
      background-color: rgb(0 0 0 / 42%);
      border-color: rgb(255 255 255 / 38%);
      box-shadow: 0 10px 24px rgb(0 0 0 / 22%);
      transform: translateY(-3px);

      .avatar img,
      .avatar-fallback {
        transform: scale(1.06);
      }
    }

    &:active {
      transform: translateY(-1px) scale(0.99);
    }

    &:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
  }

  .avatar {
    position: relative;
    flex: 0 0 auto;
    width: 48px;
    height: 48px;
    overflow: hidden;
    border: 2px solid rgb(255 255 255 / 78%);
    border-radius: 50%;
    background: linear-gradient(135deg, rgb(176 216 229 / 35%), rgb(120 96 148 / 70%));
    box-shadow: 0 4px 12px rgb(0 0 0 / 24%);

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.35s ease;
    }
  }

  .avatar-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    font-size: 1.1rem;
    font-weight: 600;
    transition: transform 0.35s ease;
  }

  .info {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .name {
    overflow: hidden;
    font-size: 0.98rem;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: 0.01em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .description {
    display: -webkit-box;
    overflow: hidden;
    color: rgb(255 255 255 / 72%);
    font-size: 0.75rem;
    line-height: 1.45;
    word-break: break-word;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
  }

  @media (max-width: 720px) {
    min-height: 184px;
  }

  @media (prefers-reduced-motion: reduce) {
    .friend-card {
      animation: none;
      transition: none;
    }

    .avatar img,
    .avatar-fallback {
      transition: none;
    }
  }
}

@keyframes friend-card-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
