# vite-react-ext-template

基于 **React 19** + **TypeScript** + **Vite** + **Ant Design 6** 构建的现代化 Web 扩展与后台管理系统开发模板。集成了完整的工程化规范，开箱即用，旨在提供高效、规范的开发体验。

## 项目特性

- ⚡️ **极速构建** - 使用 **Vite 8**，提供毫秒级热更新与构建体验
- ⚛️ **React 19** - 采用最新的 React 稳定特性，拥抱未来
- 📘 **TypeScript 5.9** - 严格类型检查，提升代码健壮性与可维护性
- 🎨 **Ant Design 6** - 企业级 UI 设计体系，支持最新的设计语言
- 🗃️ **Redux Toolkit** - 现代化状态管理，简化 Redux 使用
- 🧭 **React Router 7** - 声明式路由管理，灵活配置
- 🔧 **工程化规范** - 集成 ESLint + Prettier + Husky + lint-staged + Commitizen
- 🌓 **主题系统** - 内置亮色/暗色/跟随系统主题切换支持

## 目录

- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [开发规范](#开发规范)
- [Git Hooks](#git-hooks)
- [代码提交规范](#代码提交规范)
- [开发建议](#开发建议)
- [常用命令](#常用命令)
- [技术栈](#技术栈)

## 快速开始

### 环境要求

- **Node.js** >= 22.12+
- **pnpm** >= 8.0.0

### 安装与运行

```bash
# 1. 安装依赖
pnpm install

# 2. 启动开发服务器
pnpm dev

# 3. 构建生产版本
pnpm build

# 4. 预览生产构建
pnpm preview
```

## 项目结构

```text
vite-react-ext-template/
├── src/                          # 源代码目录
│   ├── assets/                   # 静态资源 (图片, 全局样式)
│   ├── components/               # 公共组件
│   │   └── ThemeProvider/        # 主题提供者组件
│   ├── hooks/                    # 自定义 Hooks
│   ├── layouts/                  # 全局布局组件
│   ├── pages/                    # 页面级组件
│   │   ├── QuickApp/             # 示例页面：快应用查询
│   │   └── Settings/             # 示例页面：系统设置
│   ├── routes/                   # 路由配置
│   ├── store/                    # 全局状态管理 (Redux Toolkit)
│   │   ├── themeSlice.ts         # 主题状态管理
│   │   ├── hooks.ts              # 类型安全的 Redux hooks
│   │   └── index.ts              # Redux store 配置
│   ├── main.tsx                  # 应用入口
│   └── vite-env.d.ts             # Vite 类型声明
├── public/                       # 公共静态资源
├── scripts/                      # 构建脚本
├── .husky/                       # Git Hooks 配置
├── docs/                         # 项目文档
├── .prettierrc                   # Prettier 配置
├── eslint.config.js              # ESLint 配置 (Flat Config)
├── package.json                  # 项目依赖配置
├── tsconfig.json                 # TypeScript 配置
├── vite.config.ts                # Vite 配置
└── README.md                     # 项目说明
```

## 开发规范

本项目强制执行代码规范，确保代码风格统一。

### 自动化检查

项目使用 ESLint (Flat Config) + Prettier 进行代码质量管控。

| 命令              | 说明                 |
| ----------------- | -------------------- |
| `pnpm format`     | 手动格式化代码       |
| `pnpm lint`       | 检查代码规范         |
| `pnpm lint --fix` | 自动修复可修复的问题 |

## Git Hooks

提交代码时会自动触发 pre-commit 钩子：

1. 自动运行 lint-staged
2. 对暂存文件执行 Prettier 格式化和 ESLint 检查
3. 如果发现错误，阻止提交并报错

> **注意**：如果提交被拦截，请根据终端报错信息修复代码后重新提交。

## 代码提交规范

项目使用 Commitizen 进行交互式提交，确保 Commit Message 符合约定式提交规范。

### 提交方式

**不要直接使用 `git commit`，请使用：**

```bash
pnpm commit
```

### 提交流程

1. 选择类型 (feat, fix, docs, style, refactor, test, chore 等)
2. 输入任务 ID (如 PROJ-123)
3. 输入简短描述
4. 确认提交

### 提交类型说明

| 类型       | 说明                             |
| ---------- | -------------------------------- |
| `feat`     | 新功能                           |
| `fix`      | 修复 bug                         |
| `docs`     | 文档更新                         |
| `style`    | 代码格式调整（不影响功能）       |
| `refactor` | 重构（既不新增功能也不修复 bug） |
| `perf`     | 性能优化                         |
| `test`     | 测试相关                         |
| `chore`    | 构建/工具链相关                  |
| `revert`   | 回滚提交                         |

### 提交格式示例

```
feat: PROJ-123 新增用户登录功能
```

## 开发建议

### 1. 目录组织

- **页面**: `src/pages/PageName/index.tsx`
- **组件**: `src/components/ComponentName/index.tsx`
- **Hooks**: `src/hooks/useHookName/index.ts`

### 2. 样式管理

推荐使用 SCSS Modules (`*.module.scss`) 以实现样式隔离，避免全局污染。

### 3. 类型定义

- 公共类型放在 `src/types` 或对应模块的 `types.ts` 中
- **严禁使用 `any`**，尽量使用 `unknown` 或明确的接口定义

## 常用命令

| 命令              | 说明                 |
| ----------------- | -------------------- |
| `pnpm dev`        | 启动开发服务器       |
| `pnpm build`      | 构建生产版本         |
| `pnpm preview`    | 预览生产构建         |
| `pnpm lint`       | 检查代码规范         |
| `pnpm lint --fix` | 自动修复代码规范问题 |
| `pnpm format`     | 格式化代码           |
| `pnpm commit`     | 交互式提交代码       |

## 技术栈

- **React 19.2.4** - UI 框架
- **TypeScript 5.9.3** - 类型系统
- **Vite 8.0.1** - 构建工具
- **Ant Design 6.3.5** - UI 组件库
- **React Router 7.13.2** - 路由管理
- **Redux Toolkit 2.11.2** - 状态管理
- **React Redux 9.2.0** - React 绑定
- **Redux Persist 6.0.0** - 状态持久化
- **SCSS 1.98.0** - 样式预处理
- **ESLint 9.39.4** - 代码检查
- **Prettier 3.8.1** - 代码格式化
- **Husky 9.1.7** - Git hooks
- **lint-staged 16.4.0** - 暂存文件检查

## 许可证

MIT
