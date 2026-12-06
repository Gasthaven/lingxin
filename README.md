# 聆心 V2.0（第一阶段工程化版本）

本版本以原始 V1.0 页面为基础进行工程化整理，保留原生 HTML、CSS、JavaScript，不引入 Vue 或 React。

## 本次调整

- 将原来单个 HTML 中的 CSS 提取到 `src/styles/main.css`。
- 将原来单个 HTML 中的 JavaScript 提取到 `src/main.js`，以 ES Module 方式加载。
- 将重复的 Base64 PNG 图片提取为独立 WebP 文件，并按内容去重。
- 引入 Vite 负责本地开发和生产构建。
- GitHub Pages 项目路径暂按 `/lingxin/` 配置，见 `vite.config.js`。
- 原 Render 后端代码保留在 `server/`，本阶段不改变后端业务逻辑。

## 本地运行

前端构建需要 Node.js 20.19+ 或 22.12+。后端 `server/` 仍按其独立 `package.json` 的 Node.js 要求运行。

```bash
npm install
npm run dev
```

因为项目的 GitHub Pages 路径是 `/lingxin/`，本地开发请打开 `http://localhost:5173/lingxin/`。

## 构建检查

```bash
npm run build
npm run preview
```

正式构建文件会生成在 `dist/`。预览构建结果时打开 `http://localhost:4173/lingxin/`。仓库已附带 `.github/workflows/deploy.yml`：把代码推送到 `main` 分支后会自动构建并发布 `dist/`。首次使用时，需要在 GitHub 仓库 Settings → Pages → Build and deployment → Source 中选择 **GitHub Actions**。

## GitHub Pages 路径配置

项目路径统一配置为 `/lingxin/`，与 `https://gasthaven.github.io/lingxin/` 对应，本地开发和构建预览也使用该路径。若仓库名发生变化，请把 `vite.config.js` 中生产环境的 `base` 改成对应仓库路径，例如 `/新仓库名/`。若以后绑定自定义域名或部署到 `用户名.github.io` 根站点，则通常改为 `/`。

## 注意事项

- 原始 V1.0 压缩包未被修改。
- 本版本尚未接入数据库、Supabase 身份认证或朋辈互助服务。
- 当前保留的第三方字体和图片 CDN 地址未在本阶段替换。
- 不要把真实 API Key、`.env` 文件或服务端密钥提交到 GitHub。
- `server/` 是独立 CommonJS 项目，后端依赖需在 `server/` 目录单独安装。
