# memoryAlbumm · 私人实体画册式电子纪念册 (v2.0)

一套全栈私人电子纪念册与实体画册排版工作台，支持**本地独立运行**（Node.js 24 原生零后端依赖）与 **Cloudflare Workers + D1 + R2** 一键免备案云端部署。

- 在线演示站：<https://memoryalbum.app>

## 核心特性

- **私密账号与好友分级权限**：注册自动分配唯一短 ID（如 `ZN-10482`），默认仅自己可见；互加好友默认「只可读」，书架主人可随时按好友单独切换「只可读 ↔ 可共同编辑」或解除好友关系（服务端实时校验防越权，删除整本仅限主人）。
- **懒人模式一键成书**：支持批量上传多张图片，从 6 套风格鲜明的整本出版主题（瑞士大刊 / 高饱和杂志撞色 / 日常手绘手账 / 千禧复古 Y2K / 情侣私藏纪念 / 复古胶片纪实）中选择并一键成书；成书阶段纯图无配文、搭配可自由二次编辑的手写艺术字与主题/生日点缀，生成后可随时进入编辑态选图插入配文与精修。
- **实体精装 3D 翻书体验**：精装书壳、多层纸边叠影、真实光学中缝阴影（不畸变不遮挡照片）、真双面 3D 翻页动画与柔和棉纸翻书音效。
- **沉浸式翻阅 + 右置实时工作台**：默认纯净沉浸浏览，点击「编辑」开启右置竖向工具栏与实时参数抽屉，支持全屏无滚动实时预览与完整移动端适配。
- **丰富模板与分类贴纸库**：完整保留原有 28 款经典刊物模板 + 新增 12 款纯净主题版式、12 款装裱相框、13 款刊物/便签/气泡配文样式（10 种字体 × 14 色 + 自定义取色）、54 款全新分类高精矢量贴纸（艺术手写字 / 小表情 / 日常记录 / 生日派对 / 情侣纪念 / 千禧复古 / 精装刊物）、出版纸色 + 多巴胺配色（9 组 27 色）+ 8 款全局桌台画布主题（本地记忆）。
- **整本翻书视频导出 & 高清 PNG/PDF**：支持离线生成 16:9 横屏 / 9:16 竖屏整本翻书动画 MP4（可选柔和翻书音效；电脑端优先自选文件夹保存，手机端优先系统原生分享保存至相册并自动降级兜底），同时保留单页/双跨页 2.5× 超清 PNG 与整本 PDF 导出。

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

1. 创建 D1 数据库并应用建表脚本 `worker/schema.sql`（若是从 v1.0 线上旧库升级，请改用平滑迁移脚本 `worker/migrations/0002_friend_permissions.sql` 以保留已有用户和纪念册数据）：
   ```bash
   npx wrangler d1 create folio-zine-db --location=apac
   npx wrangler d1 execute folio-zine-db --remote --file=worker/schema.sql
   # 旧线上库平滑升级好友权限与上传资源回收表（仅需执行一次）：
   npx wrangler d1 execute folio-zine-db --remote --file=worker/migrations/0002_friend_permissions.sql
   npx wrangler d1 execute folio-zine-db --remote --file=worker/migrations/0003_upload_assets.sql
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
