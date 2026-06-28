import { ArrowRight, GalleryHorizontal, Info, Palette } from "lucide-react";
import { CanvasPage } from "./pages/CanvasPage";

type Route = "/" | "/canvas" | "/about" | "/gallery";

function getRoute(): Route {
  const path = window.location.pathname;
  if (path === "/canvas" || path === "/about" || path === "/gallery") return path;
  return "/";
}

export default function App() {
  const route = getRoute();

  return (
    <div className="app-shell">
      {route !== "/canvas" && <SiteHeader />}
      {route === "/" && <HomePage />}
      {route === "/canvas" && <CanvasPage />}
      {route === "/about" && <AboutPage />}
      {route === "/gallery" && <GalleryPage />}
    </div>
  );
}

function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="WorldCanvas 首页">
        <span className="brand-mark">
          <Palette size={18} />
        </span>
        <span>WorldCanvas</span>
      </a>
      <nav className="site-nav" aria-label="主导航">
        <a href="/canvas">Canvas</a>
        <a href="/gallery">Gallery</a>
        <a href="/about">About</a>
      </nav>
    </header>
  );
}

function HomePage() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <h1>WorldCanvas</h1>
          <p>一块全球共享的实时画布。打开页面，和世界另一端的人在同一个空间里画画、涂鸦、留下小小痕迹。</p>
          <div className="hero-actions">
            <a className="primary-link" href="/canvas">
              进入共享画布
              <ArrowRight size={18} />
            </a>
            <a className="secondary-link" href="/about">
              了解规则
            </a>
          </div>
        </div>
        <div className="hero-preview" aria-hidden="true">
          <div className="preview-toolbar">
            <span />
            <span />
            <span />
          </div>
          <div className="preview-canvas">
            <div className="preview-line line-a" />
            <div className="preview-line line-b" />
            <div className="preview-line line-c" />
          </div>
        </div>
      </section>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="content-page">
      <section>
        <Info size={28} />
        <h1>项目说明和规则</h1>
        <p>
          WorldCanvas 当前是 MVP：匿名用户可以在同一块共享画布上实时绘画。每一笔都会记录 ownerId 和
          protected 字段，为未来的作品保护、审核、导出和历史回放预留结构。
        </p>
        <ul className="rule-list">
          <li>尊重别人的作品，不恶意覆盖。</li>
          <li>不要绘制违法、攻击性或侵犯隐私的内容。</li>
          <li>第一阶段保护开关只记录数据，强权限校验会在第二阶段实现。</li>
        </ul>
      </section>
    </main>
  );
}

function GalleryPage() {
  return (
    <main className="content-page">
      <section>
        <GalleryHorizontal size={28} />
        <h1>作品墙</h1>
        <p>这里未来会展示精选画布快照、热门作品、每日主题和用户归档。MVP 阶段先保留入口。</p>
        <a className="primary-link compact" href="/canvas">
          回到画布
          <ArrowRight size={16} />
        </a>
      </section>
    </main>
  );
}
