# 聆心 V2.0 · 原生 JavaScript + Vite

本分支把原来单文件 HTML 中的页面结构、CSS、JavaScript 和图片拆开管理；不引入 Vue 或 React。

## 本次变更

- 原生页面逻辑迁移到 src/main.js。
- 两段内嵌样式提取到 src/styles/main.css。
- 21 张唯一 PNG 图像保存在 assets-src/embedded，构建前压缩为 WebP。
- 使用 Vite 构建，GitHub Pages 路径设置为 /lingxin/。
- Render 后端地址与 AI 请求逻辑保持不变。

## 本地运行

要求 Node.js 20.19+ 或 22.12+，并安装 Python 3。

```bash
python -m pip install Pillow
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

## GitHub Pages

首次使用前，在仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。PR 会运行构建检查；合并到 main 后，部署工作流会发布 dist 目录。

## 说明

这次只进行前端工程化和图片资源拆分，不修改 Render 后端、不接入数据库或用户认证。第三方字体仍由 jsDelivr 加载，需继续观察目标用户网络下的可用性。
