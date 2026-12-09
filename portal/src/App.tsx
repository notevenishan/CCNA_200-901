import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { TopNav } from "./components/TopNav";
import { QuickRefDrawer } from "./components/QuickRefDrawer";
import { CommandPalette } from "./components/CommandPalette";
import { DrillHub } from "./components/DrillFrame";
import { Bench } from "./views/Bench";
import { DomainReader } from "./views/DomainReader";
import { FlashDrill } from "./views/FlashDrill";
import { FillBlank } from "./views/FillBlank";
import { Matcher } from "./views/Matcher";
import { ExhibitInspector } from "./views/ExhibitInspector";
import { Cram } from "./views/Cram";
import { Roadmap } from "./views/Roadmap";
import { Footer } from "./components/Footer";

const PracticePapers = lazy(() => import("./views/PracticePapers").then((m) => ({ default: m.PracticePapers })));
import { useRoute } from "./lib/route";
import { isTypingTarget } from "./lib/util";

function View() {
  const { parts, params } = useRoute();
  const [view, arg] = parts;
  const domain = Number(params.get("domain")) || 0;
  switch (view) {
    case "domain": {
      const n = Number(arg);
      if (n >= 1 && n <= 6) return <DomainReader key={n} n={n} focus={params.get("s") ?? undefined} />;
      return <Bench />;
    }
    case "drill":
      if (arg === "flash") return <FlashDrill domain={domain} />;
      if (arg === "fill") return <FillBlank domain={domain} />;
      if (arg === "match") return <Matcher setId={params.get("set") ?? undefined} />;
      if (arg === "exhibit") return <ExhibitInspector domain={domain} />;
      return <DrillHub />;
    case "practice-papers":
      return (
        <Suspense fallback={<div className="mx-auto max-w-[1040px] px-8 pt-14 font-mono text-[13px] text-ink-3">Loading questions…</div>}>
          <PracticePapers domain={domain} />
        </Suspense>
      );
    case "cram":
      return <Cram focus={params.get("s") ?? undefined} />;
    case "roadmap":
      return <Roadmap focus={params.get("s") ?? undefined} />;
    default:
      return <Bench />;
  }
}

export function App() {
  const [palette, setPalette] = useState(false);
  const [refOpen, setRefOpen] = useState(false);
  const route = useRoute();
  const main = useRef<HTMLElement>(null);
  const routeKey = route.parts.join("/");

  useEffect(() => {
    setPalette(false);
    setRefOpen(false);
    if (!route.params.get("s")) main.current?.scrollTo({ top: 0 });
  }, [routeKey, route.params]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target) || palette) return;
      if (e.key === "/") {
        e.preventDefault();
        setPalette(true);
      } else if (e.key === "\\") {
        e.preventDefault();
        setRefOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [palette]);

  return (
    <>
      <main ref={main} className="h-full overflow-y-auto">
        <TopNav onPalette={() => setPalette(true)} onRef={() => setRefOpen(true)} />
        <div key={routeKey} className="page-in pb-24">
          <View />
        </div>
        <Footer />
      </main>
      <QuickRefDrawer open={refOpen} onClose={() => setRefOpen(false)} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </>
  );
}
