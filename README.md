# Kanso（简素）— Hugo Theme `v0.0.1`

[简体中文](#简体中文) · [English](#english) · [GitHub](https://github.com/IOACX/hugo-theme-kanso)

---

## 简体中文

**Kanso（简素）** 是一款克制、高速、支持 **简体中文 / English** 双语切换的 Hugo 博客主题，专注阅读体验与排版节奏，不依赖 Node.js 构建链。所有样式、脚本、语言包、搜索索引与归档分片均由 **Hugo Pipes** 原生编译并生成指纹。

> 配置文档：完整的 `config/_default/params.yml` 与 `[params]` 字段说明见 [PARAMS-GUIDE.md](./PARAMS-GUIDE.md)。

### 核心特性

- **零外部 JS 依赖**：原生 CSS + Vanilla JS，默认内联压缩 CSS、异步加载 WebFont、延迟加载 AdSense 脚本，保护首屏 LCP。
- **双语 i18n（构建默认 + 站内实时切换）**：
  - 内置 `zh-cn`、`zh-hans`、`zh`、`en` 语言文件（`i18n/`）与运行时语言包（`data/i18n/`）。
  - 可在 `hugo.toml` 通过 `defaultContentLanguage` 或 `[params.i18n].defaultLanguage` 设定默认显示语言。
  - 可在博客页面通过语言切换按钮（支持置于顶栏 `header` 或页脚 `footer`）实时切换界面语言与一言/名言，无需刷新页面；若站点启用了 Hugo 多语言内容（`[languages.*]`），切换时会优先跳转至对应译文页面。
- **外链离开提醒**：弹窗展示目标域名、协议（HTTPS / HTTP）与完整链接，支持复制链接、站点白名单、主域名及子域名自动放行；访客可在弹窗勾选或通过页脚偏好区开关自主控制。
- **分片全文检索（`Ctrl+K` / `⌘+K`）**：按需加载 `/search-index/manifest.json` 与 `shard-N.json`，通过 Web Worker 执行中英文全文与模糊检索（不支持 Worker 时自动回退主线程），支持分类筛选、关键词高亮与最近搜索记录。
- **可定制导航与阅读视图**：
  - 顶栏单一响应式 `<nav>`，支持 `params.yml` 的 `nav:` 或标准 `[[menus.main]]`，自动去重与排序；默认路由（`/`、`/archives/`、`/friends/`、`/about/`）在默认文案下自动跟随语言切换。
  - 首页：分类筛选折叠栏、16:10 封面卡片（首图 `fetchpriority="high"`）、博主名片与可排序侧栏模块。
  - 文章页：阅读进度条、专注阅读模式（桌面端）、时效性提示、吸顶滚动高亮目录（H1–H5，移动端底部抽屉）、代码高亮复制与换行切换、灯箱预览、版权卡片、相关推荐与评论（Giscus / Waline / Twikoo，跟随暗黑模式同步）。
  - 独立页面：按年分片懒加载的时间线归档（`/archives/`）、三栏友链（`/friends/`，`data/friends.yml`）、关于页（`/about/`）。
- **可控广告位开关**：`params.adsense` 提供总开关 `enable` 与 4 个独立广告位开关（`sidebar`、`footer`、`articleBottom`、`inArticle`），关闭时无需清空广告位 ID。

### 快速开始

1. 将本主题放入站点的 `themes/kanso` 目录。
2. 在站点 `hugo.toml` 中启用主题并设置默认语言：

```toml
baseURL = "https://example.com/"
title = "我的数字花园"
theme = "kanso"
hasCJKLanguage = true

# 方式一：使用 Hugo 标准配置设定默认语言（"zh-cn" | "zh-hans" | "zh" | "en"）
languageCode = "zh-cn"
defaultContentLanguage = "zh-cn"

# 方式二（可选）：通过主题参数覆盖默认界面语言并控制站内切换按钮
[params.i18n]
  enable = true             # 开启运行时双语切换
  showToggle = true         # 显示语言切换按钮
  defaultLanguage = ""      # "" 跟随 defaultContentLanguage；也可显式填 "zh-cn" 或 "en"
  autoDetect = false        # 首次访问且无本地记录时，是否按浏览器语言自动切换
  togglePosition = "header" # "header"（顶栏） | "footer"（页脚偏好区）
```

3. 参考 [PARAMS-GUIDE.md](./PARAMS-GUIDE.md) 配置 `config/_default/params.yml`。
4. 本地预览（建议使用 Hugo Extended `v0.140+`）：

```bash
hugo server -D
```

### 内置短代码

- **提示框 Callout**：`{{< callout title="提示" type="info|tip|warning" >}}正文内容{{< /callout >}}`
- **图集 Gallery**：`{{< gallery src1="..." alt1="..." src2="..." alt2="..." caption="..." >}}`
- **文内广告 Ad**：`{{< ad >}}` 或 `{{< ad slot="1234567890" >}}`（仅在 `adsense.enable`、`adsense.inArticle`、`adsense.client` 与广告位 ID 同时有效时渲染）

---

## English

**Kanso** is a minimalist, high-speed Hugo blog theme with built-in **Simplified Chinese / English** switching, clean editorial typography, and zero Node.js build dependencies. Styles, scripts, runtime language packs, sharded search indexes, and archive shards are all compiled and fingerprinted natively by **Hugo Pipes**.

> Configuration Guide: See [PARAMS-GUIDE.md](./PARAMS-GUIDE.md) for the complete `config/_default/params.yml` and `[params]` reference.

### Highlights

- **Zero External JS Dependencies**: Pure CSS and vanilla JS minified via Hugo Pipes, with inlined CSS, async WebFonts, and deferred AdSense loading enabled by default to protect LCP.
- **Bilingual i18n (Build-Time Default + Live Toggle)**:
  - Ships `en`, `zh-cn`, `zh-hans`, and `zh` locale files (`i18n/`) plus runtime JSON language packs (`data/i18n/`).
  - Set the default display language via `defaultContentLanguage` in `hugo.toml` or override it via `[params.i18n].defaultLanguage`.
  - Switch the UI language and Daily Quote widget directly on the blog (`header` or `footer`) without reloading. On Hugo multilingual sites (`[languages.*]`), the switcher navigates to the translated page when one exists.
- **External Link Warning**: Intercepts outbound links with a confirmation dialog displaying hostname, protocol (`HTTPS` / `HTTP`), and full URL, with copy-to-clipboard, domain whitelist, auto-trusted root/subdomains, and a footer preference toggle.
- **Sharded Full-Text Search (`Ctrl+K` / `⌘+K`)**: Fetches `/search-index/manifest.json` and `shard-N.json` on demand inside a Web Worker (with main-thread fallback), supporting CJK & English full-text search, fuzzy matching, category filters, keyword highlighting, and recent searches.
- **Customizable Navigation & Editorial Views**:
  - Single responsive `<nav>` supporting `params.yml` (`nav:`) or standard `[[menus.main]]`, automatically deduplicated and sorted. Standard routes (`/`, `/archives/`, `/friends/`, `/about/`) follow language switching automatically when using default labels.
  - **Home**: Collapsible category filter bar, 16:10 cover cards (first card LCP-prioritized), author profile card, and reorderable sidebar widgets.
  - **Article**: Reading progress bar, desktop focus mode, stale-content notice, sticky scroll-spy TOC (H1–H5, mobile bottom sheet), copyable/wrappable code blocks, image lightbox, copyright card, related posts, and comments (**Giscus / Waline / Twikoo** with dark-mode sync).
  - **Special Pages**: Year-sharded lazy-loading **Archives** (`/archives/`), 3-column **Friends** blogroll (`/friends/` via `data/friends.yml`), and **About** (`/about/`).
- **Explicit AdSense Placement Switches**: `params.adsense` exposes a master `enable` flag plus per-slot switches (`sidebar`, `footer`, `articleBottom`, `inArticle`), so slots can be disabled without deleting their IDs.

### Quick Start

1. Place this theme under `themes/kanso` in your Hugo site.
2. Enable the theme and pick your default language in `hugo.toml`:

```toml
baseURL = "https://example.com/"
title = "My Digital Garden"
theme = "kanso"

# Option 1: Standard Hugo default language ("en" | "zh-cn" | "zh-hans" | "zh")
languageCode = "en"
defaultContentLanguage = "en"

# Option 2 (optional): Override UI default language & configure the in-blog toggle
[params.i18n]
  enable = true             # Enable runtime language switching
  showToggle = true         # Show the language switcher button
  defaultLanguage = ""      # "" follows defaultContentLanguage; or set "en" / "zh-cn"
  autoDetect = false        # Auto-pick browser language on first visit when unset
  togglePosition = "header" # "header" | "footer"
```

3. Configure `config/_default/params.yml` using [PARAMS-GUIDE.md](./PARAMS-GUIDE.md).
4. Start the dev server (Hugo Extended `v0.140+` recommended):

```bash
hugo server -D
```

### Built-in Shortcodes

- **Callout**: `{{< callout title="Note" type="info|tip|warning" >}}Content{{< /callout >}}`
- **Gallery**: `{{< gallery src1="..." alt1="..." src2="..." alt2="..." caption="..." >}}`
- **In-Article Ad**: `{{< ad >}}` or `{{< ad slot="1234567890" >}}` (renders only when `adsense.enable`, `adsense.inArticle`, `adsense.client`, and a slot ID are all active)

## License

MIT License
