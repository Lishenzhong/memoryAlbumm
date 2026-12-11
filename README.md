# FOLIO ZINE · 私人实体画册式电子纪念册

一套全栈私人电子纪念册与潮流刊物排版工作台，支持**本地独立运行**（Node.js 24 原生零后端依赖）与 **Cloudflare Workers + D1 + R2** 一键免备案云端部署。

- 在线演示站：<https://memoryalbum.app>

## 核心特性

- **私密账号与好友书架互看**：注册自动分配唯一短 ID（如 `ZN-10482`），默认仅自己可见；通过 ID 邀请并经对方同意后，可优雅只读翻阅好友书架。
- **实体精装 3D 翻书体验**：精装布纹书壳、多层纸边叠影、真实光学中缝阴影（不畸变不遮挡照片）、真双面 3D 翻页动画与柔和棉纸翻书音效。
- **沉浸式翻阅 + 右置实时工作台**：默认纯净沉浸浏览，点击「编辑」开启右置竖向工具栏与实时参数抽屉，支持全屏无滚动实时预览与完整移动端适配。
- **26 款高级刊物模板 & 无损精修裁剪**：涵盖 1～7 张照片智能推荐版式、4 款杂志特刊版式、无损原图比例裁剪、11 款装裱相框、13 款刊物/便签/气泡配文样式（10 种字体 × 14 色 + 自定义取色）、18 款可拖拽潮流贴纸、出版纸色 + 多巴胺配色（9 组 27 色）+ 8 款全局桌台画布主题（本地记忆）。
- **高清导出与云端优化**：支持单页/双跨页 2.5× 超清 PNG 导出与整本 PDF 打印排版；前端内置高清 WebP 自动压缩，兼顾画质与国内外访问速度。

## 本地运行

需要 Node.js v24+（后端基于原生 `node:http`、`node:sqlite`、`node:crypto`，零第三方后端依赖）：

```bash
# 安装前端依赖
npm install

# 构建前端生产包
npm run build

# 启动本地全栈服务（默认监听 http://localhost:3188）
npm start
```

开发热更新模式：分别运行 `npm run server` 与 `npm run dev`。

## Cloudflare Workers + D1 + R2 云端部署

1. 创建 D1 数据库并应用建表脚本 `worker/schema.sql`：
   ```bash
   npx wrangler d1 create folio-zine-db --location=apac
   npx wrangler d1 execute folio-zine-db --remote --file=worker/schema.sql
   ```
2. 创建 R2 存储桶：
   ```bash
   npx wrangler r2 bucket create folio-zine-uploads --location=apac
   ```
3. 将 `wrangler.jsonc` 中的 `database_id`、域名与存储桶名替换为你的配置，然后一键构建部署：
   ```bash
   npm run deploy
   ```

> 注：本地敏感凭证（如 `.wrangler-config/.env`）与本地数据库 `data/` 均已加入 `.gitignore`，不会被提交至仓库。
