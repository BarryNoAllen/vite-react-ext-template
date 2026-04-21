import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';

// 自定义插件：构建完成后复制文件
function copyChromeFilesPlugin() {
  return {
    name: 'copy-chrome-files',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');

      // 复制 manifest.json
      const srcManifest = path.resolve(__dirname, 'src/chrome/manifest.json');
      const distManifest = path.resolve(distDir, 'manifest.json');

      try {
        if (existsSync(srcManifest)) {
          copyFileSync(srcManifest, distManifest);
          console.log('✓ manifest.json 已复制到 dist 目录');
        } else {
          console.error('✗ src/chrome/manifest.json 文件不存在');
        }
      } catch (error) {
        console.error('✗ 复制 manifest.json 失败:', error);
      }

      // 复制 assets 目录
      const srcAssetsDir = path.resolve(__dirname, 'src/assets');
      const distAssetsDir = path.resolve(distDir, 'assets');

      try {
        if (existsSync(srcAssetsDir)) {
          // 确保目标目录存在
          if (!existsSync(distAssetsDir)) {
            mkdirSync(distAssetsDir, { recursive: true });
          }

          // 递归复制目录内容
          function copyDir(src: string, dest: string) {
            const entries = readdirSync(src);
            for (const entry of entries) {
              const srcPath = path.join(src, entry);
              const destPath = path.join(dest, entry);
              const stat = statSync(srcPath);

              if (stat.isDirectory()) {
                if (!existsSync(destPath)) {
                  mkdirSync(destPath, { recursive: true });
                }
                copyDir(srcPath, destPath);
              } else {
                copyFileSync(srcPath, destPath);
              }
            }
          }

          copyDir(srcAssetsDir, distAssetsDir);
          console.log('✓ assets 目录已复制到 dist/assets 目录');
        } else {
          console.log('ℹ src/assets 目录不存在，跳过复制');
        }
      } catch (error) {
        console.error('✗ 复制 assets 目录失败:', error);
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), copyChromeFilesPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        background: path.resolve(__dirname, 'src/chrome/background.ts'),
        contentScript: path.resolve(__dirname, 'src/chrome/contentScript.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        // 确保每个入口文件独立打包，不共享代码
        manualChunks: id => {
          // 如果是 node_modules 中的模块，不打包到任何 chunk 中
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          return null;
        },
      },
    },
  },
});
