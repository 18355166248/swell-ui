import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Moon, Sun } from "lucide-react";
import {
  AnimatedTabs,
  Button,
  Card,
  SwellMotionProvider,
  ToastProvider,
  Toaster,
} from "@swell/ui";
import "@swell/ui/styles.css";
import "./style.css";
import { initial, SpringLab } from "./SpringLab.js";
import { Mark } from "./Artwork.js";
import { Hero } from "./Hero.js";
import { Interactions } from "./Interactions.js";
import { categories, Gallery, type Category } from "./Gallery.js";

function App() {
  const [dark, setDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [category, setCategory] = useState<Category>("all");
  const [params, setParams] = useState(initial);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  const snippet = `{ type: "spring", stiffness: ${params.stiffness}, damping: ${params.damping}, mass: ${params.mass} }`;
  return (
    <SwellMotionProvider>
      <div className="frame">
        <Card className="navbar" variant="glass">
          <div className="brand">
            <Mark />
            Swell UI
          </div>
          <AnimatedTabs
            aria-label="组件分类"
            items={categories}
            value={category}
            onValueChange={setCategory}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={dark ? "切换浅色" : "切换深色"}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
        </Card>
        <main>
          <Hero />
          {(category === "all" || category === "motion") && <Interactions />}
          <ToastProvider>
            <Gallery category={category} snippet={snippet} />
            <Toaster />
          </ToastProvider>
          {(category === "all" || category === "motion") && (
            <>
              <div className="section-title">
                <h2>弹簧调试</h2>
              </div>
              <SpringLab params={params} onChange={setParams} />
            </>
          )}
        </main>
        <footer>
          <Mark /> Swell UI <span>动效跟随系统的「减少动态效果」设置</span>
        </footer>
      </div>
    </SwellMotionProvider>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
