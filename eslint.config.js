import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  // 1. 忽略构建产物和依赖
  globalIgnores([
    'dist',
    'node_modules',
    'coverage',
    '.git',
    '.husky',
    'adb-chrome-host',
    'tsconfig.*',
  ]),

  {
    // 2. 修改这里：增加 js，匹配所有 JS/TS 文件（包含根目录的 vite.config.ts）
    files: ['**/*.{js,jsx,ts,tsx}'],

    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettierConfig, // Prettier 配置，必须在最后
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        ...globals.node, // 3. 重要：添加 node 环境，防止 vite.config.ts 报错 process/defineConfig 未定义
      },
    },
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      'prettier/prettier': 'error', // 将 Prettier 格式化问题作为 ESLint 错误
    },
  },
]);
