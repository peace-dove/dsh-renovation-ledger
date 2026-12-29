# 本地开发

这个仓库既是自用插件的源码，也是以后发布版本的唯一来源。**真实账本不在仓库里**。

## 本地安装

在 DSH 的插件管理里把本目录作为本地 bundle 安装。命令行等价形式（`<profile>` 换成正在用的 profile，本机 Desktop 是 `desktop`）：

```sh
dsh plugin --profile desktop add /path/to/dsh-renovation-ledger
```

这样装的是指向本目录的 `link:`，不是把代码再拷一份到 profile。以后只改这个仓库即可。改完后在插件页对「装修账本」关闭再启用一次（或重启 DSH），然后从左侧重新打开页面。

> 同一时间只保留一份安装来源，不要同时启用旧的 `@dsh-local/...` 副本和这个仓库，否则会注册重复的入口。

## 开发环境

需要 Node.js `^24.22.3 || >=26.13.1`（与 DSH `0.4.0-rc.1` 的要求一致）和 pnpm。`pnpm-workspace.yaml` 已允许 `esbuild` 的安装脚本，正常执行 `pnpm install` 即可。

## 数据位置

账本数据在 DSH 数据目录，不在仓库里：

```text
$DSH_HOME/data/view-b3d4d88c-b9b0-47f2-b84b-912b2d96bcef/ledger.json
```

未设置 `DSH_HOME` 时就是 `~/.dsh/...`。

账单在 `bills`，合同在 `contracts`，时间线手动事件在 `events`；账单日期改了，时间线上的付款条目会自动跟着变，不会重复存储。

`src/host/store.js` 里的 `DATA_OWNER` 是原来本地安装的稳定存储标识。**改它等于改数据文件路径**；要改就先备份，再写迁移。下面的数据文件不要提交进 Git：

- `ledger.json`
- 真实截图或带真实金额、商家、合同名的测试数据
- `.env` 等凭据

做测试时用临时 `DSH_HOME` 或内存数据，不要直接拿真实账本试。

## 代码结构

- `index.js` — Host 入口，只负责把账本路由挂到 DSH 的 `webServer` 上。
- `src/host/store.js` — 账本 JSON 的校验、旧版本兼容和原子写入。
- `src/host/route.js` — 同源 HTTP 路由、请求体限制和 owner 权限判断。
- `src/shared/limits.js` — Host / Client 共用的数量与字段长度限制。
- `src/shared/ledger-model.js` — 纯数据函数：草稿校验、排序、合同汇总、已付比例、时间线分组。
- `src/shared/excel-export.js` — 不依赖第三方库的 `.xlsx` 构建。
- `src/client/` — 浏览器端源码：文案、图标、样式、同源请求和 `components/` 下的 React 组件。
- `scripts/build-client.mjs` — 用 esbuild 把 `src/client` 打包成 `client.js`，并套上 DSH 的 module-loader 入口。
- `test/` — 用 Node 内置 `node:test` 运行的测试。
- `client.js` — 生成产物，不要手改；改完源码后运行 `pnpm build`。

开发依赖只有 `esbuild`、`react` 和 `react-test-renderer`，只在构建和测试时使用；浏览器端 React 仍由 DSH 提供。

## 测试与提交前检查

```sh
pnpm install
pnpm test
pnpm check
git status
```

如果终端里没有全局 `node`，这台 Mac 可以直接用 DSH 自带的 Node：

```sh
DSH_NODE='/Applications/DeepSeek Harness.app/Contents/Resources/runtime/primary-runtime/dependencies/node/bin/node'
"$DSH_NODE" --test
"$DSH_NODE" scripts/build-client.mjs --check
```

至少走一遍：新建合同 → 记一笔并关联合同 → 看总览/合同卡片的已付与还没付 → 编辑这笔账单。

## Excel 导出

导出完全在浏览器端生成 `.xlsx`：`src/shared/excel-export.js` 里有一个不依赖第三方库的 stored-ZIP 写入器，以及 `buildLedgerWorkbook` 拼出的「总览 / 付款明细 / 合同汇总 / 时间线事件」四个工作表。没有新增网络请求，也不会把账本写到别处。

改完导出逻辑后，至少用 openpyxl 或 `document_render` 打开测试文件看一遍；测试数据用临时目录或内存数据。

## 发布时再做

- 把 `package.json` 的仓库地址补上；给 GitHub 仓库加 `dsh-plugin` topic。
- 需要额外浏览量时把包发布到 npm（可选）。
- 按 awesome-dsh-plugin 的贡献指南提交一个 `data/plugins/<owner>__<repo>.yml` 条目。
