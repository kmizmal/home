<template>
  <div ref="widgetTarget" class="sakana-widget" aria-label="Sakana widget" />
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import "sakana-widget/lib/index.css";
import SakanaWidget from "sakana-widget";

const widgetTarget = ref(null);
let widgetInstance = null;

// 自定义角色图必须是普通字符串（sakana-widget 会对角色做 structuredClone）
const setupCharacter = () => {
  const character = SakanaWidget.getCharacter("chisato");
  const image = import.meta.env.VITE_SAKANA_WIDGET_IMG;
  if (image) character.image = image;
  try {
    SakanaWidget.registerCharacter("zmal", character);
    return "zmal";
  } catch (error) {
    console.warn("自定义 Sakana 角色注册失败，回退默认角色", error);
    return "chisato";
  }
};
const characterId = setupCharacter();

const mountWidget = () => {
  if (!widgetTarget.value) return;
  try {
    widgetInstance = new SakanaWidget({
      character: characterId,
      autoFit: true,
    }).mount(widgetTarget.value);
  } catch (error) {
    console.warn("Sakana 挂载失败，已跳过该装饰组件", error);
    widgetInstance = null;
  }
};

onMounted(() => {
  mountWidget();
});

onBeforeUnmount(() => {
  widgetInstance?.unmount?.();
  widgetInstance = null;
});
</script>

<style scoped>
.sakana-widget {
  position: fixed;
  right: clamp(12px, 2vw, 32px);
  bottom: calc(46px + 12px);
  width: min(260px, 34vw);
  z-index: 5;
}

@media (max-width: 720px) {
  .sakana-widget {
    width: 180px;
    right: 16px;
    bottom: calc(46px + 16px);
  }
}

@media (max-width: 480px) {
  .sakana-widget {
    width: 150px;
    right: 12px;
    bottom: calc(46px + 16px);
  }
}
</style>
