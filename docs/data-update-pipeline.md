# 村超数据每日更新流程

## 2.0 实际运行方式

- `npm run build --workspace @cunchao/shared` 后运行 `node scripts/update-public-data.mjs`、`node --test scripts/fixtures.test.mjs` 和 `npm run build --workspace @cunchao/web`。API 和 H5 共用 `apps/web/public/data/bootstrap.json`。API 常驻进程在发布后需重启。
- GitHub Actions 每日 00:30、02:30、04:30 UTC 检查三个贵州省政府栏目。保留历史、过滤导航、校验图片和赛程，连同图片提交。Vercel 发布需有效的 VERCEL_TOKEN 和原工程配置。Pages 镜像在数据工作流完成后独立构建，即使 Vercel 失败也能发布最新已提交版本。
- 赛事编辑维护 `data/manual/matches.json`。可信数据源接通后，在仓库 Actions Secrets 设置 FIXTURES_URL 及可选 FIXTURES_TOKEN。HTTPS GET 返回 `{ "matches": [...] }`，格式见 `scripts/fixtures.mjs`。同一场次保持 id 不变，延期传 postponed，赛果传 finished 和 score，未赛传 scheduled 和带时区的 startsAt。来源字段为 source 与 originalUrl。可选 guideId、articleId、homeTeamId 和 awayTeamId 关联站内实体。不得上传未公开名单、联系方式和密钥到公开数据文件。
- 合作源无效时回退到上次有效记录，人工同 ID 记录优先。无授权前只使用公开核实的赛程。省政府图文公告不是结构化接口，需人工校对后才能进入对阵表。首版精选和旅程维护在 `data/manual/edition.mjs`，村寨图片候选在 `data/manual/village-guides.json`。
- 移动包内置同版数据，使用 schema 2 和 updatedAt 判断远程数据。Vercel 原址与 GitHub Pages 镜像分别请求，失败不清空缓存。内容与客户端版本独立，升级功能需重新安装。

## 以下为 1.0 历史方案，已由上文替代

## 当前目标

先让 H5/APK 有一套可每天更新的基础数据，不依赖后端上线。

当前实现会生成：

```bash
apps/web/public/data/bootstrap.json
```

前端启动后优先读取这个静态 JSON；如果读取失败，再回退到内置 mock 数据。

## 数据源分层

### 资讯源

优先级：

1. 官方来源：村超官网、贵州省人民政府「贵州村超来了」专题、榕江官方发布渠道。
2. 权威媒体：新华社、人民网、光明网、贵州日报/天眼新闻、多彩贵州网等。
3. 社交平台：微信公众号、视频号、抖音等，适合做人工审核池，不建议直接无审核入库。

当前已配置：

```bash
data/sources.json
```

抓取脚本：

```bash
node scripts/update-public-data.mjs
```

### 赛事源

赛事数据分两类：

- 赛程文章：可以从公开网页每天抓取，作为资讯/赛事动态展示。
- 结构化比赛：包括主队、客队、时间、场地、比分、状态、积分等，需要官方 API、官方表格或人工维护。

当前方案：

1. 公开网页每天抓取赛程文章。
2. 结构化比赛先从 `data/manual/matches.json` 合并。
3. 拿到官方/组委会表格或接口后，新增 adapter 转换成统一 `Match` 数据。

## 每日自动化

GitHub Actions 文件：

```bash
.github/workflows/update-public-data.yml
```

默认北京时间每天 08:30 运行一次。

执行步骤：

1. 安装依赖。
2. 构建 `@cunchao/shared` 类型和数据包。
3. 抓取公开来源并生成 `apps/web/public/data/bootstrap.json`。
4. 构建 Web，验证数据没有破坏前端。
5. 如果数据变化，自动提交 `Update public data`。
6. 拉取 Vercel 项目设置，构建生产产物并部署到 Vercel Production。

## 后续接入官方 API 的位置

新增一个 adapter，例如：

```bash
scripts/sources/official-matches.mjs
```

输出统一结构：

```ts
Match[]
StandingRow[]
Team[]
```

再由 `scripts/update-public-data.mjs` 合并进 `bootstrap.json`。

## 数据质量建议

资讯可以自动入库，但建议保留来源、原文链接和发布时间。

赛程和比分属于高敏感数据，正式发布前建议至少满足其一：

- 官方 API；
- 组委会每日 Excel/CSV；
- 官方网页结构化表格；
- 人工审核后再发布。

## Vercel 自动发布

GitHub 仓库已配置以下 Actions Secrets：

```bash
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
```

每日数据更新任务成功后，会执行：

```bash
npx vercel deploy apps/web/dist --prod --yes --no-wait --force --project cunchao-static
```

这样每日任务会把已经验证构建过的静态 H5 产物部署到 `cunchao-static` 项目。用户打开 Vercel 地址时，可以看到当天更新后的 `bootstrap.json`。旧新闻会继续保留在生成文件里，新的新闻排在前面。

当前公开测试地址：

```bash
https://cunchao-static.vercel.app
```
