# Kanso（简素）配置指引 / `params.yml` Reference

> **Version:** `0.0.1` · **Hugo:** `v0.140.0+` Extended recommended (`render-table.html` requires `v0.134.0+`)  
> **File / 配置文件位置:** `config/_default/params.yml`（或 `hugo.toml` 中的 `[params]`）

---

## 1. 推荐配置结构 / Recommended Structure

```yaml
# 1. Site & Author / 站点与博主信息
mainSections: ["posts"]
dateFormat: "2006-01-02"
author: "Your Name"
email: "you@example.com"
description: "A minimalist digital garden."
subtitle: "Write simply, think clearly."
kansoAppearance: "auto"          # auto / light / dark，访客手动选择优先
avatar: "favicon.ico"
favicon: "favicon.ico"

# 2. Header & Navigation / 顶栏与导航
header:
  showRSS: true                  # 在主题切换按钮左侧显示 RSS 按钮
  showSearch: true               # 显示搜索按钮（Ctrl + K / ⌘ + K）
  showThemeToggle: true          # 显示亮暗主题切换按钮

nav:
  - name: "首页"
    url: "/"
    weight: 10
    footer: false
  - name: "归档"
    url: "/archives/"
    weight: 20
  - name: "友链"
    url: "/friends/"
    weight: 30
  - name: "关于"
    url: "/about/"
    weight: 40

# 3. Home & Sidebar / 首页与侧边栏
home:
  categoryFilterLimit: 6         # 首页分类筛选栏默认显示前 6 个

sidebar:
  categoryLimit: 6               # 侧栏分类默认显示前 6 个
  tagLimit: 6                    # 侧栏标签云默认显示前 6 个
  recommendedLimit: 5            # 首页侧栏「推荐阅读」数量
  recentLimit: 5                 # 文章侧栏「最新文章」数量
  showQuote: true                # 是否显示「一言一句」
  hitokotoAPI: "https://v1.hitokoto.cn/"
  home: ["quote", "recommended", "categories", "tags", "ad"]
  article: ["toc", "recent", "categories", "tags"]

# 4. Article Reading & TOC / 文章阅读与目录
article:
  showReadingTime: true
  showWordCount: true
  showUpdated: true              # 更新日期与发布日期不同时同时显示
  relatedCount: 3
  focusMode: true                # 仅桌面端 >= 1024px 显示专注阅读按钮
  backToTop: true
  defaultCoverFallback: true
  staleNotice:
    enable: true
    days: 180

toc:
  enable: true
  startLevel: 1
  endLevel: 5
  mobile: true                   # 移动端悬浮按钮 + 底部抽屉目录

# 5. Search & Archives / 全文检索与归档分片
search:
  enable: true
  fullText: true
  fuzzy: true
  categoryFilter: true
  categoryFilterLimit: 5
  maxResults: 20
  recentLimit: 6
  contentLength: 6000
  shardSize: 50                  # 每个分片最多 50 篇，按需加载
  worker: true                   # 使用 Web Worker 检索

archives:
  eagerYears: 2                  # 归档页首屏直出最近 2 年（文章数 > 60 时其余年份按需加载）

# 6. External Link Warning / 外链跳转提醒
externalLink:
  enable: true                   # 总开关
  allowUserToggle: true          # 允许访客通过弹窗勾选与页脚偏好区开关自主控制
  newTab: true                   # 确认后在新标签页打开外链
  whitelist: []                  # 额外免提醒域名（本站主域名与同根子域名自动放行）

# 7. Bilingual i18n / 双语界面与站内切换
i18n:
  enable: true                   # 启用运行时双语切换（按需加载 /i18n/*.json）
  showToggle: true               # 在博客页面显示语言切换按钮
  defaultLanguage: ""            # "" 跟随 hugo.toml defaultContentLanguage；可填 "zh-cn" 或 "en"
  autoDetect: false              # 无本地记录时是否按浏览器语言自动切换
  togglePosition: "header"       # "header"（顶栏） | "footer"（页脚偏好区）

# 8. Performance / 性能与 LCP 优化
performance:
  inlineCSS: true                # 内联压缩 CSS（消除渲染阻塞请求）
  webFonts: "async"              # "async" | "blocking" | false
  deferAdsense: true             # 延迟 AdSense 脚本加载（仅作用于 params.adsense.client）
  preconnectOrigins: []          # 需要提前建连的图床域名

# 9. License & Footer / 版权与页脚
# 网站版权使用 hugo.toml 顶层 copyright 文本，留空时按 since 生成年份。
# Site copyright comes from top-level copyright in hugo.toml. Leave blank to use the year range.
licenseName: "CC BY-NC-SA 4.0"
licenseShort: "BY-NC-SA"
footer:
  since: 2024

# 10. Comments / 评论系统 (giscus | waline | twikoo)
comments:
  enable: false
  provider: "giscus"

# 11. AdSense & Injector / 广告位开关与代码注入
adsense:
  enable: true                   # 总开关：false 一键关闭所有 adsense.* 脚本与广告位
  client: ""
  sidebar: true                  # 侧边栏广告位开关（同时要求 sidebar.home/article 包含 "ad"）
  sidebarSlot: ""
  footer: true                   # 页脚上方横幅广告位开关
  footerSlot: ""
  articleBottom: true            # 文章底部广告位开关
  articleBottomSlot: ""
  inArticle: true                # {{< ad >}} 短代码开关
  inArticleSlot: ""

injector:
  head_begin: ""
  head_end: ""
  body_begin: ""
  body_end: ""
  sidebar_begin: ""
  sidebar_end: ""
  article_end: ""
```

---

## 2. 分组字段详解 / Field Reference

### `header` & `nav` — 顶栏与导航
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `header.showRSS` | `bool` | `true` | 在主题切换按钮左侧显示 RSS 按钮 / Show RSS button left of the theme toggle |
| `header.showSearch` | `bool` | `true` | 显示搜索按钮（`Ctrl+K` / `⌘+K`）/ Show search trigger |
| `header.showThemeToggle` | `bool` | `true` | 显示亮暗主题切换按钮 / Show light/dark toggle |
| `nav[]` | `list` | `menus.main` | 导航项支持 `name`、`url`、`weight`、`external`、`footer`、`enabled`、`i18nKey`。内置路径（`/`、`/archives/`、`/friends/`、`/about/`）使用默认中英文名时自动联动语言切换 / Ordered, deduplicated nav items; built-in routes auto-bind `i18nKey` when using default labels |

### `home` & `sidebar` — 首页与侧边栏
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `home.categoryFilterLimit` | `int` | `6` | 顶部筛选栏默认显示分类数 / Visible categories before collapsing |
| `sidebar.categoryLimit` | `int` | `6` | 侧栏分类目录默认显示数量 / Visible sidebar categories |
| `sidebar.tagLimit` | `int` | `6` | 侧栏标签云默认显示数量 / Visible sidebar tags |
| `sidebar.recommendedLimit` | `int` | `5` | 首页「推荐阅读」篇数 / Recommended reading count on home |
| `sidebar.recentLimit` | `int` | `5` | 文章页「最新文章」篇数 / Latest posts count on articles |
| `sidebar.showQuote` | `bool` | `true` | 是否显示「一言一句」/ Show Daily Quote widget |
| `sidebar.hitokotoAPI` | `string` | `"https://v1.hitokoto.cn/"` | 仅在中文界面激活远程一言 API；英文界面自动改用本地 `data/quotes_en.yaml` / Hitokoto endpoint (active only in Chinese UI; English uses `data/quotes_en.yaml`) |
| `sidebar.home` | `string[]` | `["quote","recommended","categories","tags","ad"]` | 首页侧栏模块顺序 / Ordered home sidebar widgets |
| `sidebar.article` | `string[]` | `["toc","recent","categories","tags"]` | 文章页侧栏模块顺序 / Ordered article sidebar widgets |

### `article` & `toc` — 文章阅读与目录
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `article.showReadingTime` | `bool` | `true` | 显示预计阅读时间 / Show estimated reading time |
| `article.showWordCount` | `bool` | `true` | 显示文章字数 / Show word count |
| `article.showUpdated` | `bool` | `true` | `lastmod` 与 `date` 不同天时同时显示 / Show `lastmod` when updated on a later day |
| `article.relatedCount` | `int` | `3` | 文末相关推荐篇数（`0` 关闭）/ Related posts count (`0` disables) |
| `article.focusMode` | `bool` | `true` | 专注阅读开关（仅桌面端）/ Focus reading toggle (desktop only) |
| `article.backToTop` | `bool` | `true` | 悬浮返回顶部按钮 / Floating back-to-top button |
| `article.defaultCoverFallback` | `bool` | `true` | 无封面图时显示首字占位图 / Monogram cover fallback |
| `article.staleNotice.enable` | `bool` | `true` | 时效性提示开关（单篇可设 `staleNotice: false`）/ Stale-content banner toggle |
| `article.staleNotice.days` | `int` | `180` | 触发时效提示的天数阈值 / Age threshold in days |
| `toc.enable` | `bool` | `true` | 目录总开关（单篇可设 `toc: false`）/ TOC master toggle |
| `toc.startLevel` / `endLevel` | `int` | `1` / `5` | 目录标题层级范围（支持 H1–H6）/ Heading level bounds |
| `toc.mobile` | `bool` | `true` | 移动端悬浮按钮与底部抽屉目录 / Mobile floating button & drawer |

### `search` & `archives` — 检索与归档
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `search.enable` | `bool` | `true` | 启用站内检索 / Enable search modal |
| `search.fullText` | `bool` | `true` | 索引正文纯文本 / Index plain-text body |
| `search.fuzzy` | `bool` | `true` | 子序列与中文双字模糊匹配 / Subsequence & CJK bigram fuzzy search |
| `search.categoryFilter` | `bool` | `true` | 搜索弹窗内显示分类筛选 / Category filter pills in modal |
| `search.categoryFilterLimit` | `int` | `5` | 搜索弹窗最多显示分类数 / Max category pills in modal |
| `search.maxResults` | `int` | `20` | 单次最多返回结果数 / Max results per query |
| `search.recentLimit` | `int` | `6` | 本地保存最近搜索条数（`0` 关闭）/ Recent queries saved in `localStorage` |
| `search.contentLength` | `int` | `6000` | 单篇正文最大索引字符数 / Max indexed body characters per post |
| `search.shardSize` | `int` | `50` | 每个索引分片的文章上限 / Posts per JSON search shard |
| `search.worker` | `bool` | `true` | 使用 Web Worker 检索（失败自动回退主线程）/ Run search in Web Worker |
| `archives.eagerYears` | `int` | `2` | 总文章数 > 60 时首屏直出的最新年份数 / Eagerly rendered recent years when posts > 60 |

### `externalLink` — 外链跳转提醒
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `externalLink.enable` | `bool` | `true` | 开启外链跳转确认弹窗 / Enable leave-site reminder modal |
| `externalLink.allowUserToggle` | `bool` | `true` | 允许访客通过弹窗勾选与页脚偏好区开关控制（位于页脚最右侧，与导航链接和版权信息分离）/ Allow visitor opt-out & footer preference toggle |
| `externalLink.newTab` | `bool` | `true` | 确认后在新标签页打开外链 / Open confirmed links in a new tab |
| `externalLink.whitelist` | `string[]` | `[]` | 额外免提醒域名列表（本站主域名与同根子域名自动放行）/ Extra trusted domains |

### `i18n` — 双语与站内切换
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `i18n.enable` | `bool` | `true` | 启用运行时双语切换；语言包生成在 `/i18n/zh-cn.<hash>.json` 与 `/i18n/en.<hash>.json`，按需拉取并缓存 / Enable runtime switching with on-demand hashed packs |
| `i18n.showToggle` | `bool` | `true` | 显示切换按钮（需 `i18n.enable: true`）/ Show language toggle button |
| `i18n.defaultLanguage` | `string` | `""` | 留空或 `"auto"` 时跟随 `hugo.toml` 的 `defaultContentLanguage`；填 `"zh-cn"` 或 `"en"` 可在构建期强制覆盖默认 UI 语言 / Override default UI language at build time |
| `i18n.autoDetect` | `bool` | `false` | 首次访问且 `localStorage` 无记录时，是否按浏览器语言自动切换（默认关闭以保持首屏渲染与 SEO 一致）/ Auto-detect `navigator.language` on first visit |
| `i18n.togglePosition` | `string` | `"header"` | `"header"`（顶栏按钮，高可见性）或 `"footer"`（页脚偏好区，与外链提醒并排）/ Switcher placement |

> **单语言与多语言差异 / Single- vs Multi-Language Note:**  
> 单语言博客切换时仅更新主题 UI、导航默认文案、弹窗、提示语与一言/名言，正文内容保持不变；若站点配置了 `[languages.*]` 且当前页面存在译文，切换按钮会直接跳转至对应语言 URL。

### `performance` — 性能与 LCP
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `performance.inlineCSS` | `bool` | `true` | 在 `<head>` 内联压缩 CSS / Inline minified CSS |
| `performance.webFonts` | `string\|bool` | `"async"` | `"async"` 非阻塞加载、`"blocking"` 同步加载、`false` 仅系统字体 / WebFont loading strategy |
| `performance.deferAdsense` | `bool` | `true` | 延迟加载 AdSense 全局脚本至空闲或首次交互（仅对 `params.adsense.client` 生效，不会作用于手写进 `injector.head_end` 的脚本）/ Defer AdSense script (applies to `params.adsense.client` only) |
| `performance.preconnectOrigins` | `string[]` | `[]` | 提前 `preconnect` 的外部域名列表 / Extra origins for early preconnect |

### `adsense` & `injector` — 广告位开关与代码注入
| Key | Type | Default | Description (中文 / EN) |
| :--- | :--- | :--- | :--- |
| `adsense.enable` | `bool` | `true` | AdSense 总开关；设为 `false` 可禁用脚本与全部广告位，保留已填 ID / Master switch for `adsense.*` script and all slots |
| `adsense.client` | `string` | `""` | Publisher ID（如 `ca-pub-...`）/ Publisher ID |
| `adsense.sidebar` / `sidebarSlot` | `bool` / `string` | `true` / `""` | 侧栏广告开关与 Slot ID；同时需要在 `sidebar.home` 或 `sidebar.article` 中包含 `"ad"` 才会渲染 / Sidebar unit (also requires `"ad"` in sidebar list) |
| `adsense.footer` / `footerSlot` | `bool` / `string` | `true` / `""` | 页脚上方横幅广告开关与 Slot ID / Footer banner unit |
| `adsense.articleBottom` / `articleBottomSlot` | `bool` / `string` | `true` / `""` | 文章底部广告开关与 Slot ID / Article bottom unit |
| `adsense.inArticle` / `inArticleSlot` | `bool` / `string` | `true` / `""` | `{{< ad >}}` 短代码开关与默认 Slot ID（必须有有效 Slot ID 才会输出 `<ins>`）/ Shortcode unit (requires a slot ID) |
| `injector.*` | `string` | `""` | `head_begin` / `head_end` / `body_begin` / `body_end` / `sidebar_begin` / `sidebar_end` / `article_end`；其中 `body_end`、`sidebar_end`、`article_end` 仅在内容包含 `adsbygoogle` 或 `data-ad-slot` 时才会套用广告容器与 `aria-label="广告"`，`sidebar_begin` 与 `sidebar_end` 仍受侧栏 `"ad"` 项控制 / Raw HTML injection hooks; ad-container wrapping activates only when snippet looks like an ad |

> **排障提示 / Troubleshooting:**  
> - 若把 AdSense 代码直接粘贴在 `injector.head_end`、`injector.body_end`、`injector.sidebar_end` 中，`adsense.enable` 与 `performance.deferAdsense` 不会接管它们；迁移到 `params.adsense.*` 后即可统一开关与延迟加载。  
> - 在移动端（`< 1024px`），当存在页脚广告容器 `.kanso-ad-footer-wrap` 时，CSS 会自动隐藏侧边栏广告位，避免两块广告紧挨堆叠。

### `comments` & `friendExchange`
- **`comments`**: `enable`、`provider`（`"giscus"` | `"waline"` | `"twikoo"`）及对应子配置；主题亮暗状态自动同步。
- **`friendExchange`**: `name`、`url`、`avatar`、`desc`、`email`、`tip`，用于 `/friends/` 页展示本站申请交换信息（友链数据位于 `data/friends.yml`）。
