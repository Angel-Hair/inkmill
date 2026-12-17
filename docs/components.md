# 内容组件

所有内容组件都在 `templates/components.html` 中定义，统一使用 `inkmill.` 命名空间。组件在 Markdown 解析之前执行，组件输出中的 HTML 必须保持顶格，避免被 Markdown 当作代码块。

组件调用语法：

- 无 body：`{{<inkmill.组件名 参数 />}}`
- 有 body：`{% <inkmill.组件名 参数> %}内容{% </inkmill.组件名> %}`
- 非字符串参数使用花括号：`gl={true}`

需要访问当前页面路径的组件（`card`、`table`、`echarts`）通过 Tera implicit parameter `@page` 自动取得当前页面，调用时不需要手动传 `page`。

具体使用案例见 `content/posts/demo/index.md` 的Demo文章源码，以下为各组件语法详细说明：

## admonition

```markdown
{% <inkmill.admonition type="tip" title="标题"> %}
这里是 Markdown 内容。
{% </inkmill.admonition> %}
```

- `type`：必填，`info` / `tip` / `caution` / `warning`
- `title`：可选
- body：Markdown

## card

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

## stats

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

## timeline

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

## table

```markdown
{{<inkmill.table src="sample.csv" />}}
{{<inkmill.table src="sample.toml" />}}
```

- `src`：必填，CSV 或 TOML 文件路径
- CSV：首行为表头
- TOML：需要 `headers` 和 `rows` 键，可选 `caption`
- 文件路径解析规则与 Zola colocated assets 一致；不带 `/` 时默认在文章 `assets/` 下查找

## echarts

```markdown
{{<inkmill.echarts src="surface-wave.json" gl={true} />}}
{{<inkmill.echarts src="covariance-matrix.json" height="480px" />}}
```

- `src`：必填，colocated JSON 文件
- `width`：默认 `75%`
- `height`：默认 `300px`
- `gl`：默认 `false`；3D 图表传 `gl={true}`
- 组件不依赖 shortcode 的 `nth`，前端脚本按 DOM 顺序绑定 `.echarts-option` 和 `.echarts-chart`

## mermaid

```markdown
{% <inkmill.mermaid width="60%" height="300px"> %}
sequenceDiagram
    A->>B: Hello
{% </inkmill.mermaid> %}
```

- `width`：默认 `75%`
- `height`：可选，默认由内容决定
- body：Mermaid 原始文本

## math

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
