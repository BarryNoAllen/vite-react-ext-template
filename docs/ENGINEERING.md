# 项目工程化配置说明

## 代码规范

### ESLint + Prettier

项目使用 ESLint 和 Prettier 进行代码规范检查和格式化。

#### 配置文件

- `.prettierrc` - Prettier 配置
- `eslint.config.js` - ESLint 配置（集成 Prettier）

#### 使用方式

**手动格式化：**

```bash
pnpm format
```

**检查代码规范：**

```bash
pnpm lint
```

## Git Hooks

项目使用 Husky 和 lint-staged 实现 Git 提交前自动检查和格式化。

### 工作流程

1. **修改代码** - 正常开发
2. **git add** - 添加文件到暂存区
3. **git commit** - 提交时自动触发以下流程：
   - 运行 lint-staged
   - 对暂存的文件自动执行 Prettier 格式化
   - 对暂存的文件自动执行 ESLint 检查和修复
   - 如果检查失败，阻止提交

### 配置说明

**lint-staged 配置：**

```json
"lint-staged": {
  "*.{ts,tsx,js,jsx}": [
    "prettier --write",
    "eslint --fix"
  ],
  "*.{json,md}": [
    "prettier --write"
  ]
}
```

**pre-commit hook：**

```bash
pnpm lint-staged
```

## 代码提交

项目提供了交互式提交工具，确保提交信息规范。

### 使用方式

```bash
pnpm commit
```

### 提交流程

1. 选择提交类型（feat/fix/docs/style/refactor/perf/test/chore/revert）
2. 输入任务ID（可选，用于关联任务系统）
3. 输入提交信息
4. 确认提交信息
5. 自动执行 git add 和 git commit

### 提交信息格式

```
<type>: <subject>

关联任务: #<task-id>
```

**类型说明：**

- `feat` - 新功能
- `fix` - 修复bug
- `docs` - 文档更新
- `style` - 代码格式调整
- `refactor` - 重构
- `perf` - 性能优化
- `test` - 测试相关
- `chore` - 构建/工具链相关
- `revert` - 回滚

## 最佳实践

1. **开发前**：确保项目依赖已安装（`pnpm install`）
2. **开发中**：定期运行 `pnpm lint` 检查代码
3. **提交前**：Git hooks 会自动格式化和检查代码
4. **提交时**：使用 `pnpm commit` 确保提交信息规范
5. **提交后**：确保代码已通过所有检查

## 故障排除

### 提交被阻止

如果提交被阻止，通常是因为：

- ESLint 检查失败
- TypeScript 类型错误
- 代码格式不符合规范

**解决方法：**

```bash
# 查看错误详情
pnpm lint

# 自动修复可修复的问题
pnpm format

# 手动修复后重新提交
git add .
git commit
```

### Husky 不工作

如果 Git hooks 不生效：

```bash
# 重新初始化 Husky
pnpm exec husky install
```
