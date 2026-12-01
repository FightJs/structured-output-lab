# 结构化输出失败实验台 · Structured Output Lab

**给接入 LLM 结构化输出的开发者，一组能直接运行的反例。** 用同一张订单观察三件事：JSON 能不能解析、字段符合哪些约束、结果有没有交付业务需要的内容。

[打开 GitHub Pages 在线实验台](https://fightjs.github.io/structured-output-lab/)

## 它解决什么问题

假设原始订单应包含 `BOOK` 和 `PEN`，模型却只返回了第一项：

```json
{
  "orderId": "ORD-1042",
  "items": ["BOOK"]
}
```

这段文本可以解析，订单号和商品数组也符合演示 Schema。由于原订单还有一件 `PEN`，这份输出不能直接进入下游处理。业务层必须掌握原始订单的预期商品，才能指出具体缺项。

这个实验适合用于接入前设计验收条件、给团队解释失败原因，或把合成案例带回自己的测试套件。

## 三层检查怎样工作

| 检查层 | 本项目验证的内容 | 失败后的结果 |
| --- | --- | --- |
| JSON 语法 | 用 `JSON.parse` 检查能否解析输入文本 | 跳过 Schema 与业务检查 |
| Schema 结构 | 用 Ajv 检查订单对象包含非空字符串 `orderId` 和非空字符串数组 `items`，且没有额外字段 | 跳过业务检查 |
| 业务完整性 | 按预设商品清单检查 `BOOK` 和 `PEN` 是否都出现，允许额外商品 | 报告缺少的商品编码 |

Schema 是结构契约。这里的预期清单来自演示业务上下文，每笔真实订单应从自己的可信数据源取得对应的预期值。

## 在线怎么用

1. 打开实验台，默认案例「遗漏商品」会立即展示「通过 → 通过 → 失败」。
2. 点击「载入对照样例」，观察明细包含两件预期商品后如何变成三个通过。
3. 切换到「字段类型错误」或「JSON 截断」，比较第一个失败的检查层。
4. 在编辑框粘贴自己的订单 JSON，再点击「运行检查」。输入上限为 256 KiB，仍按页面上的固定 Schema 和预期商品清单检查。
5. 展开页面下方的规则可以看完整 Schema。点击「下载合成案例」可获得当前所选案例的失败文本、对照文本、预期状态、Schema 和商品清单。下载内容始终来自内置案例。

| 合成案例 | JSON 语法 | Schema | 业务完整性 |
| --- | --- | --- | --- |
| 遗漏商品 | 通过 | 通过 | 失败 |
| 字段类型错误 | 通过 | 失败 | 跳过 |
| JSON 截断 | 失败 | 跳过 | 跳过 |
| 对照样例 | 通过 | 通过 | 通过 |

## 本地运行与部署

需要 Node.js 22、npm 和一个现代浏览器。使用 Python 3 启动本地静态服务器。

```bash
git clone https://github.com/FightJs/structured-output-lab.git
cd structured-output-lab
npm ci
npm test
npm run build
python3 -m http.server 8000 --directory site
```

访问 [本地实验台](http://localhost:8000/)。安装依赖并构建后，可以断网运行本地版本。GitHub Actions 在 `main` 更新时安装依赖、运行测试、构建和发布 `site/` 到 GitHub Pages。

- `core.mjs` 定义 Schema、业务校验和案例。
- `core.test.mjs` 核对案例结果、对照样例、异常结构和 UTF-8 输入限额。
- `src.mjs` 处理案例选择、编辑、结果展示和下载。
- `site/` 存放静态页面与构建产物。

## 范围和数据处理

首版是固定订单场景的教学工具，包含 3 个原创合成反例。输入只在当前页面内处理，不上传和持久化。页面无需账户、模型 API 或 API Key。对照样例由项目预先编写，点击后会替换编辑框中的内容。业务检查只覆盖预设商品是否出现，金额、数量、重复商品和事实准确性均超出当前规则范围。

上游讨论提供了问题背景。本站案例由人工合成，未对这些报告做模型复现。 [Vercel AI SDK #20620](https://github.com/vercel/ai/issues/20620) · [Anthropic TypeScript SDK #928](https://github.com/anthropics/anthropic-sdk-typescript/issues/928)
