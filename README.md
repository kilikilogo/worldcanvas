# WorldCanvas

WorldCanvas 是一个 Cloudflare Pages / Workers / Durable Objects 架构的全球共享实时绘画网站 MVP。所有访问者可以匿名进入同一块画布，看到别人实时绘画，也可以自己用鼠标或触屏绘制。

当前版本重点实现：

- React + Vite + TypeScript 前端
- 鼠标 / 触屏绘画
- 颜色、画笔粗细、橡皮擦、保护开关
- 缩放和拖动画布
- 在线人数和连接状态
- WebSocket 自动重连
- Durable Object 房间广播和当前画布状态保存
- stroke 数据中保留 `ownerId` 和 `protected`

## 项目结构

```text
worldcanvas/
  src/
    components/        React 组件
    lib/               anonymousId、WebSocket、canvas 工具
    pages/             页面
    types/             前后端共享类型
  worker/
    index.ts           Cloudflare Worker + Durable Object
  functions/api/
    README.md          预留 Pages Functions 说明
  wrangler.toml        Cloudflare 绑定示例
```

## 本地开发

安装依赖：

```bash
npm install
```

启动前端开发服务器：

```bash
npm run dev
```

另开一个终端启动 Cloudflare Worker / Durable Object：

```bash
npm run cf:dev
```

Vite 会把 `/api/*` 和 WebSocket 请求代理到 `http://127.0.0.1:8787`。浏览器访问：

```text
http://localhost:5173
```

常用检查：

```bash
npm run typecheck
npm run lint
npm run build
```

## API 合约

### `GET /api/canvas/:room/websocket`

建立 WebSocket 连接。客户端发送：

- `hello`
- `stroke`
- `clear-local`
- `cursor`，已预留

服务端发送：

- `init`
- `stroke`
- `clear-local`
- `presence`
- `error`

### `GET /api/canvas/:room/state`

返回当前房间快照：

```ts
{
  room: string;
  strokes: Stroke[];
  onlineUsers: number;
}
```

## Stroke 数据结构

```ts
type Stroke = {
  id: string;
  userId: string;
  anonymousId: string;
  points: { x: number; y: number; pressure?: number }[];
  color: string;
  size: number;
  tool: "brush" | "eraser";
  createdAt: number;
  protected: boolean;
  ownerId: string;
};
```

第一阶段允许匿名绘画。前端会在 `localStorage` 中生成 `worldcanvas.anonymousId`，每一笔默认属于这个匿名 ID。`protected = true` 目前只进入数据结构；后端强权限校验放在第二阶段。

## Cloudflare 资源

你需要手动创建或准备这些资源：

- Durable Object：`CanvasRoom`
- D1 database：建议名称 `worldcanvas`
- R2 bucket：建议名称 `worldcanvas-assets`
- KV namespace：建议名称 `worldcanvas-kv`
- Turnstile site key：未来可选，用于防机器人

`wrangler.toml` 已经包含绑定示例：

- `CANVAS_ROOM`
- `WORLDCANVAS_DB`
- `WORLDCANVAS_BUCKET`
- `WORLDCANVAS_KV`
- `PUBLIC_TURNSTILE_SITE_KEY`

创建资源后，把 `database_id` 和 `kv_namespaces.id` 替换为你自己的值。

## 需要你手动完成的部署步骤

1. 创建 GitHub 仓库。
2. 把本项目代码 push 到 GitHub。
3. 在 Cloudflare Dashboard 创建 Pages 项目。
4. 绑定 GitHub 仓库。
5. 设置构建命令：`npm run build`。
6. 设置构建输出目录：`dist`。
7. 在 Pages/Workers 设置中配置 Durable Object、D1、R2、KV bindings。
8. 设置必要环境变量，例如未来的 Turnstile site key。
9. 手动触发部署。

本项目不会自动 push、不会自动创建 Cloudflare 项目、不会自动部署。

## 当前 MVP 限制

- 画布状态保存在 Durable Object SQLite storage 中，单房间最多返回最近 5000 笔。
- 橡皮擦第一版是白色覆盖，不是几何级删除。
- `protected` 字段已保存，但还没有强制权限校验。
- MiniMap 是占位组件。
- 当前是单入口房间，默认 `global`，URL 可用 `?room=xxx` 扩展。
- 未来需要 tile-based canvas、快照、分区和清理策略，避免无限画布状态过大。

## 第二阶段预留

- 用户登录
- 作品保护和后端权限校验
- 举报和审核
- 画布分区
- 作品墙
- 导出 PNG
- 每日 / 每周主题画布
- 管理员后台
- 防刷限制
- Cloudflare Turnstile
- 历史回放
- 画布快照
- 热门作品排行榜
