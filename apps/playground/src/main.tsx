import { lazy, StrictMode, Suspense, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { Moon, Pause, Play, Sun } from "lucide-react";
import {
  Button,
  SwellMotionProvider,
  ToastProvider,
  Toaster,
  TracingBeam,
  type ButtonMaterial,
} from "@swell/ui";
import "@swell/ui/styles.css";
import "./style.css";
import { initial, SpringLab } from "./SpringLab.js";
import { SitePreview } from "./site/SitePreview.js";
import { Wave } from "./site/Wave.js";
import { MobilePreview } from "./MobilePreview.js";
import { Hero } from "./Hero.js";
import { Gallery } from "./Gallery.js";
import { Interactions } from "./Interactions.js";
import {
  SiteContext,
  SiteDock,
  StatusIsland,
  useFeedback,
} from "./site/Controls.js";
import { Showcase, Platforms } from "./site/Showcase.js";
import { Exhibits } from "./site/Exhibits.js";
import { pages, categories, materials, type Page } from "./site/routes.js";
import { useNavigation, useSession } from "./site/navigation.js";
import "./site/site.css";
import "./site/showcase.css";

const DesktopPreview = lazy(() => import("./DesktopPreview.js"));
const AdminPreview = lazy(() => import("./AdminPreview.js"));

function App() {
  const [dark, setDark] = useSession(
    "dark",
    matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [paused, setPaused] = useSession("paused", false);
  const [params, setParams] = useSession("spring", initial);
  const {
    page,
    detail,
    hash,
    category,
    material,
    href,
    follow,
    navigate,
    lastNote,
    target,
    expanded,
    setExpanded,
  } = useNavigation();
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  const feedback = useFeedback();
  const [savedMaterial, saveMaterial] = useSession<ButtonMaterial>(
    "material",
    "liquid",
  );
  const materialPage = page.id === "button-materials";
  // 材质深链与前进后退优先，离开页面后将同一选择带到其他视图。
  const active = materialPage ? material.value : savedMaterial;
  useLayoutEffect(() => {
    if (materialPage) saveMaterial(material.value);
  }, [materialPage, material]);
  function changeMaterial(value: ButtonMaterial) {
    if (value === active) return;
    if (materialPage) navigate("#button-materials/" + value);
    else saveMaterial(value);
    const label = materials.find((item) => item.value === value)!.label;
    feedback.notify("已同步 · " + label, label);
  }
  function toggleTheme() {
    setDark(!dark);
    feedback.notify(
      dark ? "已切换浅色主题" : "已切换深色主题",
      dark ? "浅色" : "深色",
    );
  }
  const pageHref = (id: Page) =>
    id === "button-materials" ? "#button-materials/" + active : href(id);
  const full = page.id === "site" && expanded;
  const snippet = `{ type: "spring", stiffness: ${params.stiffness}, damping: ${params.damping}, mass: ${params.mass} }`;
  return (
    <SwellMotionProvider>
      <SiteContext.Provider
        value={{ ...feedback, material: active, changeMaterial }}
      >
        <div
          className="site"
          data-expanded={full}
          data-material={active}
          data-page={page.id}
          onClick={follow}
        >
          <Wave home={page.id === "site"} paused={paused || full} />
          <header>
            <nav aria-label="主导航" className="site-line site-width">
              <a
                href="#site"
                className="site-logo"
                aria-label="Swell UI 首页"
                title="Swell UI"
              >
                <img
                  alt=""
                  width="36"
                  height="36"
                  src={`${import.meta.env.BASE_URL}swell.svg`}
                />
              </a>
              {pages.map((item) => (
                <a
                  key={item.id}
                  href={pageHref(item.id)}
                  className="site-link"
                  aria-label={item.label}
                  aria-current={page === item ? "page" : undefined}
                >
                  <span>{item.label}</span>
                  <span>{item.short}</span>
                </a>
              ))}
              <StatusIsland />
              <Button
                size="icon"
                variant="ghost"
                className="site-motion"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "播放光效" : "暂停光效"}
                title={paused ? "播放光效" : "暂停光效"}
              >
                {paused ? <Play /> : <Pause />}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="site-theme"
                onClick={toggleTheme}
                aria-label={dark ? "切换浅色" : "切换深色"}
              >
                {dark ? <Sun /> : <Moon />}
              </Button>
            </nav>
          </header>
          <main className="site-width" aria-label={page.label}>
            <TracingBeam className="site-trace">
              {page.id === "site" && (
                <>
                  {!full && <Showcase paused={paused} />}
                  <SitePreview
                    route={detail}
                    lastNote={lastNote}
                    navigate={navigate}
                    expanded={full}
                    setExpanded={setExpanded}
                  />
                  {!full && (
                    <>
                      <Exhibits />
                      <Platforms />
                    </>
                  )}
                </>
              )}
              {page.id === "gallery" && (
                <>
                  <nav aria-label="组件分类" className="catalog-tabs">
                    {categories.map((item) => (
                      <a
                        key={item.value}
                        href={
                          item.value === "all"
                            ? "#gallery"
                            : "#gallery/" + item.value
                        }
                        aria-current={item === category ? "page" : undefined}
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                  <ToastProvider key={hash}>
                    <Gallery
                      category={category.value}
                      snippet={snippet}
                      target={target}
                      material={active}
                    />
                    {(category.value === "all" ||
                      category.value === "motion") && <Interactions />}
                    <Toaster className="site-notices" />
                  </ToastProvider>
                </>
              )}
              {page.id === "button-materials" && (
                <Gallery
                  category="controls"
                  snippet={snippet}
                  material={active}
                  onMaterial={changeMaterial}
                />
              )}
              {page.id === "desktop" && (
                <Suspense fallback={null}>
                  <DesktopPreview toggleTheme={toggleTheme} />
                </Suspense>
              )}
              {page.id === "admin" && (
                <Suspense fallback={null}>
                  <AdminPreview />
                </Suspense>
              )}
              {page.id === "mobile" && (
                <MobilePreview dark={dark} toggleTheme={toggleTheme} />
              )}
              {page.id === "lab" && (
                <section className="lab-page">
                  <div className="section-title">
                    <h2>弹簧调试</h2>
                  </div>
                  <SpringLab params={params} onChange={setParams} />
                  <Hero />
                  <Interactions />
                </section>
              )}
            </TracingBeam>
          </main>
          {!full && (
            <SiteDock
              page={page.id}
              dark={dark}
              toggleTheme={toggleTheme}
              jump={(id) => {
                if (page.id === id) window.scrollTo(0, 0);
                else navigate(pageHref(id));
              }}
            />
          )}
        </div>
      </SiteContext.Provider>
    </SwellMotionProvider>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
