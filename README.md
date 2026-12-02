# 工单 2083 交付说明：工作台课程评价管理页（隐藏、恢复与回复）

页面路由 `/academy/reviews`，技术栈 React 18 + TypeScript + TDesign（tdesign-react）+ Vite，与会员空间平台工作台前端规范一致。全部接口以 mock / 接口桩实现，数据为 44 条虚构测试评价，不含任何真实个人信息或企业信息。

**路由挂载说明**：本单为单工单页面组件，当前 App.tsx 直接渲染 `ReviewManage` 页面（无路由库）。接入 S2-WB 工作台时，将该组件挂到工作台路由表的 `/academy/reviews` 路径即可，页面本体无需改动。

## 功能范围

- 筛选：课程、课期（随课程联动）、讲师、评分区间（上下限）、状态（全部 / 展示中 / 已隐藏 / 待审核）、是否有文字评价、提交时间段
- 列表卡片：总体与分项评分（内容 / 实战 / 氛围）、预设短语、文字评价、匿名标记（评价人对员工端可见，非匿名展示全名，匿名评价附匿名标记）、课程与课期、讲师、提交时间、学院回复、隐藏原因记录
- 操作：
  - 隐藏：弹窗选择原因（含个人信息 / 广告 / 人身攻击 / 与课程无关 / 其他），可补充说明（≤200 字）
  - 恢复展示：二次确认后恢复到学员端可见
  - 待审核：通过（二次确认）或驳回（可填驳回说明）
  - 回复：以「学院」身份回复，≤300 字，已回复的可编辑
- 顶部统计：当前筛选范围内的评价数、均分、1–5 星分布条形图（纯 CSS 实现，不依赖图表库）
- 待审核页签：待审核数大于 0 时显示数量角标

## 运行步骤

```bash
cd delivery_2083
npm install        # 依赖均来自 npm 官方源（react / tdesign-react / vite）
npm run dev        # 启动于 http://127.0.0.1:5183
```

浏览器访问 `http://127.0.0.1:5183` 即可进入评价管理页。

## 构建与校验

```bash
npm run build      # tsc --noEmit + vite 生产构建（本仓已验证通过）
npm run verify     # 条形图数字与 mock 数据一致性校验（需 dev server 运行中）
npm run screenshot # 重新生成 screenshots/ 下全部截图（需 dev server 运行中）
```

`npm run verify` 会从页面读取 mock 原始数据独立重算分布，并与顶部条形图 DOM 数字、角标数量逐项比对；当前输出：

```
评价数 44，均分 4.1
5星=18 4星=16 3星=6 2星=3 1星=1
校验通过：条形图数字与 mock 数据一致，角标数量与待审核条数一致。
```

截图脚本说明：截图由 `scripts/screenshot.mjs` 通过 playwright 驱动浏览器（使用系统 Edge 内核，`channel: 'msedge'`，无需额外下载浏览器）自动生成；如验收方需要复现，启动 dev server 后执行 `npm run screenshot` 即可，screenshots/ 下文件会被重新生成覆盖。

## mock 对接点说明

所有接口桩集中在 `src/api/mock.ts`，函数签名与正式接口一一对应，接入后端时仅需将该文件中的函数实现替换为真实 HTTP 调用，页面组件无需改动：

| mock 函数 | 正式接口对接点（建议） | 说明 |
| --- | --- | --- |
| `listReviews(params)` | `GET /academy/v1/reviews` | 分页列表，筛选参数见 `ListParams` |
| `getStats(params)` | `GET /academy/v1/reviews/stats` | 当前筛选范围内的总数、均分、1–5 星分布 |
| `hideReview(id, reason, note)` | `POST /academy/v1/reviews/{id}/hide` | 隐藏原因 + 补充说明 |
| `restoreReview(id)` | `POST /academy/v1/reviews/{id}/restore` | 恢复展示 |
| `replyReview(id, content)` | `PUT /academy/v1/reviews/{id}/reply` | 学院回复，≤300 字 |
| `approveReview(id)` | `POST /academy/v1/reviews/{id}/approve` | 待审核评价通过 |
| `rejectReview(id, note)` | `POST /academy/v1/reviews/{id}/reject` | 待审核评价驳回 |

依赖工单的对接点：

- **S2-IAM（身份、角色与数据范围）**：mock 处为 `src/api/mock.ts` 的 `CURRENT_STAFF` 常量（当前员工 苏晓 / staff-07，数据范围为本院全部课期）。正式接入后由 `GET /iam/v1/session/current` 返回当前员工身份、角色与可管理的数据范围，页面顶栏操作人信息与操作记录中的操作人取自该接口。
- **S2-WB（工作台前端框架）**：本页按工作台前端规范使用 TDesign 组件与布局；顶栏（品牌区、操作人区）为页内静态实现，接入 S2-WB 后由其全局框架承载，页面本体（筛选、列表、弹窗、统计）不需要调整。
- `__debugAllReviews()` 仅作为自动化校验的测试辅助存在，正式接入时可移除；页面通过 `window.__reviewManage` 暴露当前列表与统计，供 `npm run verify` 校验使用。

数据与字段约定：评价记录含 `id(UUID)/org_id/site_id/created_at/created_by/updated_at/deleted_at` 统一字段（见 `src/types.ts` 的 `Review`）；本页不涉及金额字段；mock 数据全部为虚构测试数据（学员为化名、课程与讲师均为虚构），不包含任何真实个人信息或企业信息。

## 验收标准对照表

| # | 验收标准 | 交付物 | 说明 |
| --- | --- | --- | --- |
| 1 | 隐藏、恢复、回复 3 个操作各有截图（能看到操作后的界面状态） | `screenshots/hide-action.png`、`screenshots/restore-action.png`、`screenshots/reply-action.png` | hide-action：提示「评价已隐藏」，卡片状态变为「已隐藏」并显示隐藏原因；restore-action：提示「评价已恢复展示」，处于「已隐藏」页签；reply-action：提示「回复已保存」，卡片出现新回复内容。另有 `hide-dialog.png`、`reply-dialog.png` 记录弹窗填写过程 |
| 2 | 星级分布条形图的数字与 mock 数据一致（截图） | `screenshots/star-distribution.png` + `scripts/verify_distribution.mjs` | 截图显示 44 条、均分 4.1、5星18 / 4星16 / 3星6 / 2星3 / 1星1，与 mock 数据重算结果一致；`npm run verify` 自动比对通过 |
| 3 | 存在待审核评价时页签显示数量角标（截图） | `screenshots/pending-badge.png` | mock 数据含 8 条 `status=pending` 的待审核评价，「待审核」页签显示红色角标 8 |

## 目录结构

```
delivery_2083/
├── README.md
├── package.json
├── vite.config.ts
├── tsconfig.json / tsconfig.node.json
├── index.html
├── scripts/
│   ├── screenshot.mjs           # 验收截图自动生成脚本
│   ├── verify_distribution.mjs  # 条形图与 mock 数据一致性校验脚本
│   └── count_mock.py            # mock 数据条数/状态/评分分布统计脚本
├── screenshots/                 # 验收截图（见对照表）
└── src/
    ├── main.tsx / App.tsx / global.css
    ├── types.ts                 # Review 等类型定义
    ├── api/mock.ts              # 44 条虚构评价 + 全部接口桩
    └── pages/ReviewManage/
        ├── index.tsx            # 页面主体：筛选、页签、列表、驳回弹窗
        ├── StatsPanel.tsx       # 评价数 / 均分 / 1–5 星分布条形图
        ├── ReviewCard.tsx       # 评价卡片与操作按钮
        ├── HideDialog.tsx       # 隐藏弹窗（原因 + 补充说明）
        ├── ReplyDialog.tsx      # 回复弹窗（≤300 字，可编辑）
        ├── Stars.tsx            # 只读星级展示（纯 CSS）
        └── index.css
```
