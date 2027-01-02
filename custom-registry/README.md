# 自定义组件发布

此目录负责构建和发布个人使用的 Bilibili Evolved 组件, 不修改 Evo 的运行时、
registry 全局依赖或 Webpack 配置.

当前发布:

- `live/danmaku-hover-actions`
- `live/auto-light-medal`（默认关闭；免费点赞点亮当前房间熄灭的粉丝牌）
- `live/danmaku-visibility-check`
- `live/player-position`（默认关闭，安装后按需开启）
- `live/danmaku-send-history`
- `live/autoResolution`
- `live/liveData-reAdd`

`feeds/mine-test` 是早期测试组件, 不参与发布.

正式版悬停组件随包提供灯牌与任务卡样式，沿用精简直播间的礼物面板开关，无需替换上游精简组件。
悬停组件的原生续播仍待单独验收，发布配置用 `sourceRevision` 固定到现有正式源码。
构建器会从 Git 中提取该版本源码重新构建，不影响主线中的开发实现。

## 本地构建

先安装仓库、registry 和弹幕检测组件自己的依赖:

```bash
pnpm install --frozen-lockfile
pnpm --dir registry install --frozen-lockfile
pnpm --dir registry/lib/components/live/danmaku-visibility-check install --frozen-lockfile
```

然后执行:

```bash
pnpm tsx custom-registry/build.ts
```

输出位于 `custom-registry/dist/`, 该目录不会提交到 `master`.

## 发布

推送到 `master` 后, `.github/workflows/custom-components-pages.yml` 只在自定义组件、
发布配置或工作流发生变化时运行. 也可以在 GitHub Actions 页面手动运行. 同一份
构建结果会:

- 发布到独立的 `custom-dist` 分支, 供 `raw.githubusercontent.com` 安装和更新.
- 部署到 GitHub Pages, 提供可浏览、可复制链接的入口页面.

`custom-dist` 是生成产物分支, 不与 `master` 合并. 发布 Action 只改写该分支,
不会向 `master` 提交构建文件.

首次使用时, 在仓库 **Settings → Pages → Build and deployment → Source** 中选择
**GitHub Actions**. 发布页预期地址:

<https://cccchz.github.io/Bilibili-Evolved/>

页面提供单个和批量安装链接. 复制出的地址形如:

```text
https://raw.githubusercontent.com/ccccHz/Bilibili-Evolved/custom-dist/components/live/danmaku-visibility-check.js
```

将链接粘贴到 Bilibili Evolved 的组件管理页面即可. 默认 userscript 已声明
`@connect raw.githubusercontent.com`, 同一 Raw URL 后续可供自动更新使用.
