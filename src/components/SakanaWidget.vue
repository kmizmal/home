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
  grid-area: 3 / 1;
  place-self: end;
  width: clamp(150px, min(18vh, 34vw), 240px);
  aspect-ratio: 1;
  --widget-gap: 12px;
  margin: 0 clamp(var(--widget-gap), 2vw, 32px) var(--widget-gap) 0;
  /* 允许挂件在留白内摆动，但不让变换扩大正文的滚动范围。 */
  overflow: clip;
  overflow-clip-margin: var(--widget-gap);
  isolation: isolate;
}

@media (prefers-reduced-motion: reduce) {
  .sakana-widget,
  .sakana-widget :deep(*) {
    transition: none;
    animation: none;
  }
}
</style>
