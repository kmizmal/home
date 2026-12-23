# Web/home 修复实施计划（2026-12-05）

> 执行方式：`superpowers:executing-plans`（本会话内联执行，末尾一次整体复核）。

**目标：** 首页在任何单一外部依赖失败时仍可用；移除歌单数据决定脚本执行的路径；播放器、持久化、天气、导航、日期、挂件与 PWA 缺陷按任务修复。

**架构：** 保持 Vue 3 + Vite + Pinia 的纯静态架构，不引入运行时后端。可测试的纯逻辑（日期差、壁纸链接、歌单规范化、音量解析、天气字段提取、持久化白名单）抽到 `src/utils`、`src/api`、`src/store` 下的无副作用模块，由 Node 内置测试运行器覆盖；组件只做状态与渲染编排。

**技术栈：** Vue 3.5、Vite 8、Pinia、Element Plus、Swiper、APlayer（@worstone/vue-aplayer）、sakana-widget、Node 24+ 内置 `node:test`。

**Spec：** 本文件即规格；依据为 2026-12-05 只读审查结论。

## 全局约束

- Node 基线 `>=20.19.0`（Vite 8 要求），项目与 Docker/CI 统一；不得引入新运行时依赖。
- 前端不加载远程脚本（JSONP）；远程歌词不得以 HTML 渲染；私密凭据不得进入前端产物。
- `0` 是有效音量值；`0°C` 是有效温度；空值不得渲染为 `0`。
- 持久化只恢复偏好字段，不恢复 `imgLoadStatus`、`backgroundShow`、面板与播放就绪状态。
- 不读取或修改 `.env` / `.env.example`（凭据策略归用户）。
- 不改动既有未提交改动的内容，不做全站重构，不新增后端服务。

## Review Focus

1. 冷启动首图失败 / 一直无响应时，导航是否仍可操作。
2. 旧版全量持久化快照（含 `backgroundShow: true`）刷新后是否仍能退出壁纸模式。
3. 歌单响应为旧 JSONP 格式时，是否会发起任何脚本请求。
4. 播放器未就绪时按空格 / 点播放控件是否产生未捕获异常。
5. 用户把音量调到 0 后刷新，是否仍保持静音。

## 任务

### Task 1 歌单数据契约（纯逻辑）
Files: Create `src/api/playerSource.js`, `tests/player-source.test.js`; Modify `src/api/index.js`, `package.json`.
Interfaces: `buildPlayerUrl(endpoint, {server,type,id}) -> string`；`normalizePlayerList(payload) -> Song[]`（非法输入抛 `PlayerSourceError`，含 `code`）；`src/api/index.js` 导出 `getPlayerList(server, type, id, {signal}) -> Promise<Song[]>`。

### Task 2 壁纸非阻塞与兜底
Files: Create `src/utils/wallpaper.js`, `tests/wallpaper.test.js`; Modify `src/components/Background.vue`, `src/App.vue`, `src/components/Loading.vue`.

### Task 3 Node/pnpm/Docker/CI 统一
Files: `Dockerfile`, `package.json`, `.github/workflows/view.yaml`, `README.md`, `README_EN.md`, `pnpm-workspace.yaml`.

### Task 4 播放器状态机与音量
Files: Create `src/utils/volume.js`, `tests/volume.test.js`; Modify `src/components/Player.vue`, `src/components/Music.vue`, `src/components/Footer.vue`.

### Task 5 持久化白名单与壁纸退出
Files: Create `src/store/persist.js`, `tests/persist.test.js`; Modify `src/store/index.js`, `src/App.vue`.

### Task 6 天气字段与来源降级
Files: Create `src/utils/weather.js`, `tests/weather.test.js`; Modify `src/api/index.js`, `src/components/Weather.vue`, `README.md`.

### Task 7 键盘与读屏导航
Files: `src/components/Links.vue`, `src/components/FriendSwiper.vue`, `src/components/SocialLinks.vue`, `src/components/Footer.vue`.

### Task 8 建站日期计算
Files: Create `src/utils/dateStats.js`, `tests/date-stats.test.js`; Modify `src/utils/getTime.js`, `src/components/TimeCapsule.vue`.

### Task 9 挂件容错
Files: `src/components/SakanaWidget.vue`, `src/App.vue`, `README.md`.

### Task 10 PWA 资源与更新监听
Files: `vite.config.js`, `src/main.js`.

### Task 11 测试入口与回归守护
Files: `package.json`（`test` 脚本）、`tests/*.test.js`、`.github/workflows/view.yaml`。

## 验收与回滚

- 每个任务：先写失败用例 → 实现 → 重跑；纯逻辑用 `pnpm test`，构建用 `pnpm exec vite build --outDir <临时目录>`（不覆盖 `dist`）。
- 发布前冒烟：壁纸双失败、旧快照、歌单断网/空/旧格式、静音刷新、纯键盘导航、天气不可用。
- 回滚：单独回退任务；不得恢复 JSONP、`v-html` 歌词或前端私密 Key。
