# inkmill

一个基于 [Zola](https://www.getzola.org/) 的博客主题，支持亮/暗主题、分类与标签、站内搜索、KaTeX、ECharts、Mermaid 以及多种内容组件。

本仓库根目录同时是一个可直接运行的 Demo 站点。主题文件与 Demo 配置/内容放在同一个仓库里，方便直接 `zola serve` 预览；消费方把本仓库作为 submodule 放入 `themes/inkmill` 后，Demo 的 `content/` 不会被加载，消费方使用自己的内容。

> 当前版本面向 **Zola 0.23.6+**，使用 Tera 2 components 编写内容组件。旧的 shortcode 版本保留在 tag `v0.1.0-zola-0.22.1`，仅用于 Zola 0.22.x。

## 特性

- 亮 / 暗主题切换，带首屏防闪烁与系统主题跟随
- 首页个人简介、文章归档分页、分类卡片、标签云
- Fuse.js 站内搜索（中文可用）
- Markdown 脚注与悬停提示
- **组件化 KaTeX**：只渲染 `inkmill.math` 组件，组件内部自动保护公式内容
- ECharts（含 GL）、Mermaid 图表
- 图片 Lightbox、文章 TOC 与滚动高亮
- Giscus 评论（配置 `repo_id` 后启用）
- 内容组件：`admonition`、`card`、`stats`、`timeline`、`table`、`echarts`、`mermaid`、`math`
- 完整 SEO / Open Graph / Twitter Card / JSON-LD 元数据

## 环境要求

- Zola **0.23.6** 或更高版本（Tera 2）
- 不建议与 Zola 0.22.x 共用同一份主题代码；0.22.x 请使用 tag `v0.1.0-zola-0.22.1`

## 作为主题使用

在站点根目录执行：

```bash
git submodule add https://github.com/Angel-Hair/inkmill-theme.git themes/inkmill
git submodule update --init --recursive
```

然后在站点的 `config.toml` 顶层（必须在任何 `[table]` 之前）添加：

```toml
theme = "inkmill"
```

站点需要保留自己的：

- `config.toml`（或 Zola 0.23 的 `zola.toml`）：站点信息与 `[extra]` 配置
- `content/`：`content/_index.md`、`content/posts/_index.md` 与文章
- `static/`：自己的头像、favicon 等站点素材
- `templates/`：可选的按站点覆盖（与主题同路径即可覆盖）

主题会在 `theme.toml` 的 `[extra]` 中提供默认配置，站点配置中的同名项优先。可以直接参考根目录的 `config.toml` 与 `content/` 作为起点。

### 必需的 section 结构

主题的首页模板假定存在文章 section：

- `content/_index.md`：`template = "index.html"`
- `content/posts/_index.md`：`template = "index.html"`，通常设置 `paginate_by`
- `content/about/index.md`：可选，使用 `template = "page.html"`

## 内容组件

所有内容组件都在 `templates/components.html` 中定义，统一使用 `inkmill.` 命名空间。组件在 Markdown 解析之前执行，组件输出中的 HTML 必须保持顶格，避免被 Markdown 当作代码块。

组件调用语法：

- 无 body：`{{<inkmill.组件名 参数 />}}`
- 有 body：`{% <inkmill.组件名 参数> %}内容{% </inkmill.组件名> %}`
- 非字符串参数使用花括号：`gl={true}`

需要访问当前页面路径的组件（`card`、`table`、`echarts`）通过 Tera implicit parameter `@page` 自动取得当前页面，调用时不需要手动传 `page`。

### admonition

```markdown
{% <inkmill.admonition type="tip" title="标题"> %}
这里是 Markdown 内容。
{% </inkmill.admonition> %}
```

- `type`：必填，`info` / `tip` / `caution` / `warning`
- `title`：可选
- body：Markdown

### card

```markdown
{% <inkmill.card title="标题" subtitle="副标题" left="03" type="text" color="#2d96bd"> %}
卡片正文，支持 Markdown。
{% </inkmill.card> %}
```

- `title`：必填
- `subtitle`：可选
- `left`：可选，左侧头像文本、emoji 或图片文件名
- `type`：可选，显式指定 `text` / `emoji` / `image`；未指定时按 `left` 自动推断
- `color`：可选主题色
- body：Markdown

### stats

`stats` 的 body 使用 YAML 数据：

```markdown
{% <inkmill.stats> %}
- value: "12"
  label: "已完成项目"
- value: "365"
  label: "运行天数"
  color: "#2d96bd"
{% </inkmill.stats> %}
```

字段：

- `value`：统计数值文本
- `label`：说明
- `color`：可选 CSS 颜色

### timeline

`timeline` 的 body 使用 YAML 数据：

```markdown
{% <inkmill.timeline> %}
- year: "2025.07"
  description: "**项目启动**"
- year: "2025.10"
  description: "组件开发"
{% </inkmill.timeline> %}
```

- `color`：可选组件参数，自定义时间线颜色
- body 项字段：`year`、`description`（支持行内 Markdown 语法）

### table

```markdown
{{<inkmill.table src="sample.csv" />}}
{{<inkmill.table src="sample.toml" />}}
```

- `src`：必填，CSV 或 TOML 文件路径
- CSV：首行为表头
- TOML：需要 `headers` 和 `rows` 键，可选 `caption`
- 文件路径解析规则与 Zola colocated assets 一致；不带 `/` 时默认在文章 `assets/` 下查找

### echarts

```markdown
{{<inkmill.echarts src="surface-wave.json" gl={true} />}}
{{<inkmill.echarts src="covariance-matrix.json" height="480px" />}}
```

- `src`：必填，colocated JSON 文件
- `width`：默认 `75%`
- `height`：默认 `300px`
- `gl`：默认 `false`；3D 图表传 `gl={true}`
- 组件不依赖 shortcode 的 `nth`，前端脚本按 DOM 顺序绑定 `.echarts-option` 和 `.echarts-chart`

### mermaid

```markdown
{% <inkmill.mermaid width="60%" height="300px"> %}
sequenceDiagram
    A->>B: Hello
{% </inkmill.mermaid> %}
```

- `width`：默认 `75%`
- `height`：可选，默认由内容决定
- body：Mermaid 原始文本

### math

主题只渲染 `inkmill.math` 组件中的公式，不再对页面正文做全局 KaTeX 扫描，因此普通文本里的 `$...$`、`$$...$$`、`\(...\)` 不会被误判为数学公式。

```markdown
{% <inkmill.math inline={true}> %}E = mc^2{% </inkmill.math> %}

{% <inkmill.math> %}
\begin{align}
a &= b + c
\end{align}
{% </inkmill.math> %}
```

- `inline`：默认 `false`（块级）；行内公式传 `inline={true}`
- body 直接写 TeX，不需要 `$`、`$$`、`\(`、`\[` 分隔符
- 组件会在进入 Markdown 之前把 Markdown 敏感字符编码为 HTML 实体，因此不需要双反斜杠、`\_` 等手动规避
- 前端使用 `static/js/math.js` 只渲染 `.inkmill-math` 元素；KaTeX auto-render 已移除

## 配置项

`[extra]` 中的主要字段：

| 字段 | 说明 | Demo 配置 |
|---|---|---|
| `avatar` | 首页头像路径 | `/images/avatar.svg` |
| `favicon` | 站点图标 | `/favicon.svg` |
| `home_recent_posts` | 首页最近文章数，`0` 隐藏 | `4` |
| `post_show_author` / `post_show_date` / `post_show_category` | 文章头部元信息开关 | `true` |
| `katex_enable` | 是否加载 KaTeX 与 `math.js` | `true` |
| `nav_items` | 导航项 `{ name, url }` | Posts / Categories / Tags / About |
| `social_links` | 首页社交链接 `{ name, url, icon }`，icon 支持 `blog` / `category` / `qq` / `github` | GitHub / Zola |
| `giscus_repo` / `giscus_repo_id` / `giscus_category` / `giscus_category_id` | Giscus 评论配置，`repo_id` 留空不显示评论区 | 留空 |
| `[extra.seo]` | `locale`、`default_image` 与站长验证 token | 见 Demo 配置 |

`theme.toml` 的 `[extra]` 中提供主题默认值，消费方可在自己的配置中覆盖。

开启 Giscus 前需要准备一个**公开**仓库，启用 Discussions、安装 Giscus GitHub App，并填入对应的 repo/category ID。

## 注意

- 站点未设置 `default_language` 时，Zola 生成 `search_index.en.js`，模板 `templates/base.html` 当前按这个文件名引入；如修改默认语言，需要同步调整模板或在站点侧覆盖 `base.html`。
- 主题 Demo 默认 `base_url = "https://example.com"`，部署 Demo 或正式站点时请改成自己的地址。
- `static/giallo-*.css` 由 Zola 构建生成，不需要纳入版本控制。
- Zola 0.23 仍兼容 `config.toml`，也支持 `zola.toml`；本主题不强制重命名配置文件。
- 当前主题要求 Zola 0.23.6+；旧版 0.22.1 的 shortcode 实现位于 tag `v0.1.0-zola-0.22.1`，两套语法不互通。

## 目录结构

```text
.
├── config.toml          # Demo 站点配置
├── content/             # Demo 文章与页面
├── sass/                # 主题样式
├── static/              # 主题 JS 与 Demo 占位素材
├── templates/           # 主题模板与 components.html
├── theme.toml           # Zola 主题元数据与默认配置
├── LICENSE              # MIT
├── THIRD_PARTY_NOTICES.md
└── README.md
```

## 从 0.22.x 主题升级

- `templates/shortcodes/` 已移除，改为 `templates/components.html`
- 内容中的 shortcode 调用改为 `inkmill.*` 组件调用
- `stats`、`timeline` 的 body 改为 YAML
- 数学公式改为 `inkmill.math`，并移除 KaTeX auto-render
- ECharts 的 `nth` ID 机制移除，前端按 DOM 顺序绑定图表
- `theme.toml` 的 `min_version` 提升至 `0.23.6`

## 致谢

- 设计灵感参考 [hexo-theme-Chic](https://github.com/Siricee/hexo-theme-Chic)（作者 Siricee）。
- 首页社交图标来自 [Bootstrap Icons](https://github.com/twbs/icons)，MIT 许可，详见 `THIRD_PARTY_NOTICES.md`。

## License

本仓库中的主题源码与 Demo 站点内容采用 [MIT](LICENSE) 许可，除非另有说明。

第三方资产遵循各自许可证，详见 `THIRD_PARTY_NOTICES.md`。
