# Web/home 页脚重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在保留版权、项目署名、备案与歌词切换的前提下，让页脚和正文在窄屏、短屏、键盘及减动模式下均可达。

**Architecture:** 采用方案 B，纯函数负责站点信息，单一 Footer 负责展示。应用根布局按实际内容为页脚分配空间，正文底边同时作为挂件的定位基准。

**Tech Stack:** Vue 3、Pinia、Vite、SCSS、Node `>=20.19.0`、`node:test`、现有浏览器测试能力。

**Spec:** `docs/superpowers/specs/2026-12-27-web-home-footer-design.md`（先读；以下路径和命令均相对 `Web/home`）。

## Global Constraints

- 按指定的 Ralph / 子代理方式依次执行两项任务；每项先记录真实失败，再实现、复测、独立复核。暂不提交。
- 不新增依赖，不改 `.env`、配置来源、主题、图标库、项目署名文案、播放器业务、歌词状态机、设置契约或持久化字段。
- 不用 JS resize/scroll 监听、隐藏文本、裁切或强制单行解决布局；保留现有 Transition、`v-show` 和歌词纯文本渲染。
- 缺站点 URL 回退 `https://www.imsyy.top`；无协议域名补 `//`。不以源码快照或样式字符串匹配代替行为测试。

## Review Focus

1. 非法建站日、跨年未满周年、空作者/备案：年份和分隔符正确，无空链接。
2. 超长连续文本、短屏及放大：页脚不盖正文，挂件不挡链接，末项能滚到。
3. 设置、壁纸和移动菜单切换：底栏与挂件同步隐藏和恢复，无空白占位。
4. 播放器已就绪时链接内按 Space：不切歌、不切播放、不抢焦点；普通区域快捷键仍工作。
5. 切歌缺句、减动及亮色壁纸：保留状态分支，文本可读，不逐句强制播报。

---

### Task 1: 规范化站点信息

**Files:** Create `src/utils/footer.js`; Test `tests/footer.test.js`；复用 `src/utils/dateStats.js`，不修改它。

**Interfaces:** 输入 `calendarDiff(start, end)` 的本地日历规则；导出 `normalizeFooterInfo({ start, author, icp, url }, now)`，四字段均为可空字符串，`now` 为调用方提供的有效 Date；返回 `{ years, author, icp, url }`，均为字符串。

- [ ] **1. 写测试。** 固定 `now = new Date(2026, 0, 2)`，设 `info = fields => normalizeFooterInfo(fields, now)`，按以下断言分组命名。
  - `年份区间`：`info({ start: '2025-12-31' }).years === '2025 - 2026'`；`'2024-02-29'` 得 `'2024 - 2026'`，不以满周年数倒推。
  - `单年`：`[undefined, null, '', ' ', 'bad', '2025-02-29', '2026-01-01', '2027-01-01']` 逐一断言 `info({ start }).years === '2026'`。
  - `空值及空白`：`info({ author: '  ', icp: null, url: ' ' })` 深等于 `{ years: '2026', author: '', icp: '', url: 'https://www.imsyy.top' }`；`' Alex '`、`' 沪ICP备1号 '` 分别去首尾空白。
  - `地址`：缺失同空值；`' example.org/a '` 得 `'//example.org/a'`；`'//example.org'`、`'http://example.org'`、`'https://example.org/a?b=1'` 原样保留。
- [ ] **2. 验红。** `node --test --test-isolation=none tests/footer.test.js`，确认缺少新接口；如模块加载阻断，先提供最小空返回占位，复跑确认业务断言失败。
- [ ] **3. 实现。** 只处理入参；复用 `calendarDiff` 判断有效性及先后，纯日期按本地年月日构造并回验防止无效日滚入下月；保留项目已有合法建站时间格式，仅起年早于当年时拼区间。
- [ ] **4. 验绿与交接。** 复跑单文件并运行 `pnpm test`，均零失败；复核差异，交付测试输出和导出接口。

### Task 2: 接入页脚并统一底部布局与键盘行为

**Files:** Modify `src/components/Footer.vue`、`src/App.vue:7-43,173-314`、`src/style/style.scss` 的 `#app` 相关规则、`src/components/SakanaWidget.vue:51-75`、`src/components/Music.vue:129-140`；Test 本机临时目录或已忽略目录中的独立浏览器脚本。

**Interfaces:** 消费任务 1 接口（`VITE_SITE_START/AUTHOR/ICP/URL` 分别映射至 `start/author/icp/url`，传入 `new Date()`）；无新增组件入参。输出唯一页面级 `footer#footer`，与 `main#main` 并列。

- [ ] **1. 先写浏览器检查。** 使用浏览器代理的隔离本地构建加载真实首页，阻断外网，不加载私有配置；用独立测试配置提供空值、超长连续作者/备案、长歌词，勿改真实配置。以下用例在过渡结束后断言：
  - `布局`：`!main.contains(footer)`、可见 `contentinfo` 数为 1、根和页脚 `scrollWidth <= clientWidth + 1`；滚到底后正文末项与全部链接均可到达，挂件与页脚矩形不相交。
  - `边界`：宽 320、390/391、480/481、560/561、720/721、桌面，高 568、720/721；另测横屏、200% 缩放与底部安全区。分别核对实际换行、触达和移动菜单。
  - `显隐`：分别进出设置和壁纸，隐藏时底栏、挂件及保留空间均消失，退出入口可用，恢复后布局正确；刷新只恢复原偏好。
  - `信息及链接`：空字段无空锚或孤立 `&`/`-`，保留 Made by 和项目作者；站点、项目、ICP 链接逐一核对地址与 `target="_blank" rel="noopener noreferrer"`。Tab 焦点可见，Enter 正常打开。
  - `快捷键`：以播放器就绪且正文 Space 能切换作阳性对照；聚焦链接按 Space，断言 `播放状态不变 && 焦点仍在链接 && 未拦截默认行为`；输入框和按钮不触发全局播放。
  - `歌词及视觉`：四种组合仅 `playerState && playerLrcShow` 显示歌词；换句、切歌缺句与模糊开关保持原契约；装饰图标不进无障碍树、无逐句强播。减动时无非必要过渡，亮暗背景普通文字对比度均 ≥ 4.5:1。
- [ ] **2. 验红。** 设置 `CHECK` 为浏览器代理提供的脚本绝对路径，执行 `node "$CHECK"`（按其报告补充本地参数），记录旧版地标嵌套、空分隔符等实际失败；启动错误不算红。
- [ ] **3. 接入 Footer。** 仅随有效字段渲染链接及分隔符；保留项目配置署名、ICP 的 `https://beian.miit.gov.cn` 与歌词切换；移除固定定位、固定行高裁切和隐藏文字规则，补换行、焦点、对比度及 `prefers-reduced-motion: reduce`。
- [ ] **4. 调整布局。** 在过渡的单一根容器中让正文占剩余空间、页脚按内容占行并计入安全区；解除根固定高度、正文强占视口和 `.f-ter` 的 `top: 675px`。保证溢出时可滚动；页脚和挂件沿用 `!store.backgroundShow && !store.setOpenState`。
- [ ] **5. 调整挂件及热键。** 挂件锚定正文底边，移除三处 `46px` 推导；全局 Space 在取消默认行为前排除链接等交互目标及其后代，保留重复键与就绪检查。
- [ ] **6. 验绿与交接。** 复跑同一浏览器脚本并记录人工补验项；执行 `pnpm test`、`pnpm verify:sfc`、`pnpm build`、`pnpm exec eslint src/components/Footer.vue src/App.vue src/components/SakanaWidget.vue src/components/Music.vue src/utils/footer.js tests/footer.test.js`、`git diff --check`，均应退出 0。不跑自动修复；仅关闭本次启动的服务，报告实测范围、失败及未验证项。
