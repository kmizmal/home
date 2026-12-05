import { createApp } from "vue";
import "@/style/style.scss";
import App from "@/App.vue";
// 引入 pinia
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
// swiper
import "swiper/css";
import { migrateLegacySnapshot } from "@/store/persist.js";

// 迁移旧版全量快照：去掉壁纸模式、加载状态、面板与播放状态等瞬时字段
migrateLegacySnapshot(window.localStorage);

const app = createApp(App);
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

app.use(pinia);
app.mount("#app");

// PWA：仅在支持 Service Worker 的环境（HTTPS / localhost）注册更新提醒
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    // 弹出更新提醒
    console.log("站点已更新，刷新后生效");
    ElMessage("站点已更新，刷新后生效");
  });
} else {
  console.log("当前环境不支持 Service Worker，跳过更新提醒");
}
