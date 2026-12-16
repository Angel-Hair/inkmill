# inkmill

一个基于 [Zola](https://www.getzola.org/) 的博客主题，视觉风格贴近 Chic，支持亮/暗主题、分类与标签、站内搜索、KaTeX、ECharts、Mermaid 以及多种内容 shortcode。

本仓库根目录同时是一个可直接运行的 Demo 站点。主题文件与 Demo 配置/内容放在同一个仓库里，方便直接 `zola serve` 预览；消费方把本仓库作为 submodule 放入 `themes/inkmill` 后，Demo 的 `content/` 不会被加载，消费方使用自己的内容。

## 特性

- 亮 / 暗主题切换，带首屏防闪烁与系统主题跟随
- 首页个人简介、文章归档分页、分类卡片、标签云
- Fuse.js 站内搜索（中文可用）
- Markdown 脚注与悬停提示
- KaTeX 数学公式、ECharts（含 GL）、Mermaid 图表
- 图片 Lightbox、文章 TOC 与滚动高亮
- Giscus 评论（配置 `repo_id` 后启用）
- Shortcode：`table`、`admonition`、`card`、`stats`、`timeline`、`echarts`、`mermaid`
- 完整 SEO / Open Graph / Twitter Card / JSON-LD 元数据

## 环境要求

- Zola **0.22.1**（已验证；Zola 0.23.x 有破坏性变更，本主题尚未适配）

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

- `config.toml`：站点信息与 `[extra]` 配置
- `content/`：`content/_index.md`、`content/posts/_index.md` 与文章
- `static/`：自己的头像、favicon 等站点素材
- `templates/`：可选的按站点覆盖（与主题同路径即可覆盖）

主题会在 `theme.toml` 的 `[extra]` 中提供默认配置，站点配置中的同名项优先。可以直接参考根目录的 `config.toml` 与 `content/` 作为起点。

### 必需的 section 结构

主题的首页模板假定存在文章 section：

- `content/_index.md`：`template = "index.html"`
- `content/posts/_index.md`：`template = "index.html"`，通常设置 `paginate_by`
- `content/about/index.md`：可选，使用 `template = "page.html"`

## 配置项

`[extra]` 中的主要字段：

| 字段 | 说明 | Demo 默认 |
|---|---|---|
| `avatar` | 首页头像路径 | `/images/avatar.svg` |
| `favicon` | 站点图标 | `/favicon.svg` |
| `home_recent_posts` | 首页最近文章数，`0` 隐藏 | `4` |
| `post_show_author` / `post_show_date` / `post_show_category` | 文章头部元信息开关 | `true` |
| `katex_enable` | 是否加载 KaTeX | `true` |
| `nav_items` | 导航项 `{ name, url }` | Posts / Categories / Tags / About |
| `social_links` | 首页社交链接 `{ name, url, icon }`，icon 支持 `blog` / `category` / `qq` / `github` | GitHub / Zola |
| `giscus_repo` / `giscus_repo_id` / `giscus_category` / `giscus_category_id` | Giscus 评论配置，`repo_id` 留空不显示评论区 | 留空 |
| `[extra.seo]` | `locale`、`default_image` 与站长验证 token | 见 Demo 配置 |

开启 Giscus 前需要准备一个**公开**仓库，启用 Discussions、安装 Giscus GitHub App，并填入对应的 repo/category ID。

## 内容写法

Demo 文章 `content/posts/demo/index.md` 覆盖了全部 shortcode 与科学工具用法。Quick reference：

- 表格：`{{ table(src="data.csv") }}` 或 `{{ table(src="data.toml") }}`
- 提醒：`{% admonition(type="info", title="标题") %}...{% end %}`
- 卡片：`{% card(title="标题", subtitle="副标题", left="文字或图片或 emoji") %}...{% end %}`
- 统计：`{% stats() %}` 内每行 `值 | 标签 | 可选颜色`
- 时间线：`{% timeline() %}` 内每行 `年份 | 描述`
- 图表：`{{ echarts(src="chart.json", width="75%", height="300px") }}`
- Mermaid：`{% mermaid() %}...{% end %}`

shortcode 引用的 CSV / TOML / JSON / 图片放在文章同目录的 `assets/` 下。

## 注意

- 站点未设置 `default_language` 时，Zola 生成 `search_index.en.js`，模板 `templates/base.html` 当前按这个文件名引入；如修改默认语言，需要同步调整模板或在站点侧覆盖 `base.html`。
- 主题 Demo 默认 `base_url = "https://example.com"`，部署 Demo 或正式站点时请改成自己的地址。
- `static/giallo-*.css` 由 Zola 构建生成，不需要纳入版本控制。

## 目录结构

```text
.
├── config.toml          # Demo 站点配置
├── content/             # Demo 文章与页面
├── sass/                # 主题样式
├── static/              # 主题 JS 与 Demo 占位素材
├── templates/           # 主题模板与 shortcodes
├── theme.toml           # Zola 主题元数据与默认配置
├── THIRD_PARTY_NOTICES.md
└── README.md
```

## 致谢

- 视觉风格参考 [hexo-theme-Chic](https://github.com/Siricee/hexo-theme-Chic)（作者 Siricee）。
- 首页社交图标来自 [Bootstrap Icons](https://github.com/twbs/icons)，MIT 许可，详见 `THIRD_PARTY_NOTICES.md`。

## License

尚未选定公开发布许可证。原 `hexo-theme-Chic` 使用 [CC BY-NC-SA 4.0](https://github.com/Siricee/hexo-theme-Chic/blob/master/LICENSE.md) 许可；若本主题被视为其衍生作品，公开发布时需要遵守署名、非商业性使用与相同方式共享条款。建议在正式公开前确认并补充 `LICENSE`。
