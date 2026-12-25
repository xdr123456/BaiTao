# BaiTaoCloud 反馈系统

BaiTaoCloud 反馈系统前端是一个基于 Vue 3 的单页应用，用于收集和跟进用户对系统功能的意见反馈。用户可以选择对应的系统菜单提交反馈，也可以浏览反馈、查看详情、发表评论并进行赞踩互动。项目还包含登录、按权限生成路由、用户资料和管理后台常用组件。

本仓库只包含前端代码。登录、反馈数据、评论和文件上传等功能需要连接配套后端 API 才能完整使用。

## 主要功能

- 账号登录、用户信息获取和退出登录
- 根据用户权限动态生成可访问的菜单和路由
- 选择系统菜单并提交图文反馈
- 按菜单、时间和关键词筛选反馈，并按发布时间、点赞数或评论数排序
- 查看反馈详情、发表评论，以及对反馈和评论进行赞踩
- 用户资料与头像维护、文件上传、数据图表和后台通用交互组件

## 技术栈

| 类别 | 技术 |
| --- | --- |
| 前端框架与语言 | Vue 3、Composition API、TypeScript |
| 开发与构建 | Vite 5 |
| UI 组件 | Element Plus、`@element-plus/icons-vue` |
| 路由与状态 | Vue Router 4、Vuex 4 |
| HTTP 请求 | Axios |
| 样式 | Sass / SCSS |
| 图表与富文本 | ECharts、Quill、WangEditor |
| 表格与文件处理 | ExcelJS、SheetJS (`xlsx`)、FileSaver |
| 代码检查 | ESLint、eslint-plugin-vue |

## 环境要求

- Node.js 18 或更高版本
- npm
- 可访问的配套后端服务

## 本地开发

```bash
npm install
npm run dev
```

开发服务器默认使用 `vite.config.js` 中配置的端口；可通过 `VITE_PORT` 环境变量调整。开发模式的 API 前缀默认为 `/dev-api`，Vite 会按配置将该前缀代理到后端服务。

## 构建与预览

```bash
# 生产环境构建
npm run build:prod

# 测试环境构建
npm run build:stage

# 本地预览构建产物
npm run preview

# 检查 JS 和 Vue 文件
npm run lint

# 检查 TypeScript 类型
npm run typecheck
```

TypeScript 正在渐进接入。反馈提交、列表、详情页面及对应 API 使用严格类型检查；原有其他 JavaScript 页面保持兼容，后续可逐步迁移为 TypeScript。

构建文件输出到 `feedbackSystem/`，静态资源位于其中的 `static/` 目录。应用部署路径配置为 `/feedbackSystem/`，部署服务器需按此路径提供前端静态文件，并将 API 请求转发到对应后端。

## 环境配置

项目通过 `.env.development`、`.env.staging` 和 `.env.production` 管理环境变量。`VITE_APP_BASE_API` 用作前端 API 请求前缀，当前默认值如下：

| 环境 | API 前缀 |
| --- | --- |
| 开发 | `/dev-api` |
| 测试 | `/stage-api` |
| 生产 | `/prod-api` |

修改 API 前缀或本地代理目标时，请同步检查对应环境文件和 `vite.config.js`。生产部署时还需在 Web 服务器或网关配置相应的 API 转发。
