<template>
  <footer id="footer" :class="{ blur: store.footerBlur }">
    <Transition name="fade" mode="out-in">
      <div v-if="store.playerState && store.playerLrcShow" :key="store.getPlayerLrc" class="lrc">
        <music-one theme="filled" size="18" fill="currentColor" aria-hidden="true" />
        <span class="lrc-text">{{ store.getPlayerLrc }}</span>
        <music-one theme="filled" size="18" fill="currentColor" aria-hidden="true" />
      </div>
      <div v-else class="power">
        <span>
          Copyright &copy; {{ site.years }}
          <a v-if="site.author" :href="site.url" target="_blank" rel="noopener noreferrer">
            {{ site.author }}
          </a>
        </span>
        <!-- 以下信息请不要修改哦 -->
        <span>
          Made by
          <a :href="config.github" target="_blank" rel="noopener noreferrer">
            {{ config.author }}
          </a>
        </span>
        <span v-if="site.icp">
          <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener noreferrer">
            {{ site.icp }}
          </a>
        </span>
      </div>
    </Transition>
  </footer>
</template>

<script setup>
import { MusicOne } from "@icon-park/vue-next";
import { mainStore } from "@/store";
import { normalizeFooterInfo } from "@/utils/footer.js";
import config from "@/../package.json";

const store = mainStore();
const site = normalizeFooterInfo(
  {
    start: import.meta.env.VITE_SITE_START,
    author: import.meta.env.VITE_SITE_AUTHOR,
    icp: import.meta.env.VITE_SITE_ICP,
    url: import.meta.env.VITE_SITE_URL,
  },
  new Date(),
);
</script>

<style lang="scss" scoped>
#footer {
  min-width: 0;
  padding: 0.75rem max(1rem, env(safe-area-inset-right)) calc(0.75rem + env(safe-area-inset-bottom))
    max(1rem, env(safe-area-inset-left));
  border-top: 1px solid rgb(255 255 255 / 15%);
  background-color: rgb(10 15 24 / 78%);
  text-align: center;
  font-size: 0.875rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
  transition: background-color 0.2s, opacity 0.2s;

  &.blur {
    background-color: rgb(16 24 38 / 70%);
    backdrop-filter: blur(14px) saturate(1.2);
  }

  .power,
  .lrc {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .power {
    flex-wrap: wrap;
    gap: 0.25rem 1.5rem;
    font-variant-numeric: tabular-nums;

    > span {
      max-width: 100%;
      color: #e3eaf4;
    }

    @media (min-width: 721px) {
      > span + span {
        position: relative;

        &::before {
          content: "";
          position: absolute;
          left: -0.75rem;
          top: 50%;
          height: 0.85em;
          border-left: 1px solid rgb(255 255 255 / 30%);
          transform: translateY(-50%);
        }
      }
    }
  }

  a {
    display: inline-block;
    max-width: 100%;
    border-radius: 3px;
    text-decoration: underline rgb(255 255 255 / 40%);
    text-underline-offset: 0.22em;
    transition: color 0.15s, text-decoration-color 0.15s;

    &:hover,
    &:focus-visible {
      color: #c1edff;
      text-decoration-color: currentColor;
    }

    &:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 3px;
    }
  }

  .lrc {
    gap: 0.65rem;

    .i-icon {
      display: flex;
      flex: none;
      color: #c1edff;
    }
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.15s ease-in-out;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    :deep(*) {
      transition: none !important;
      animation: none !important;
    }
  }
}
</style>
